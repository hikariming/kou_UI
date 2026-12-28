import { useEffect, useMemo, useReducer, useRef, useState, type KeyboardEvent } from "react";
import { KouButton, KouCommandDialog, KouSegmented, type KouCommandItem } from "@kou-ui/react";
import { useMedia } from "../useMedia.js";
import { DraftBar, EventBar, ReplaySlider, TopBar, type Speed, type TopBarProps } from "./Bars.js";
import { MACHINES, ORDERS } from "./data.ts";
import { draftForOp, type Draft } from "./draft.ts";
import {
  HORIZON,
  STEP,
  clock,
  endOf,
  findConflicts,
  measure,
  outputAt,
  recoveryPlans,
  scheduleOrder,
  snap,
  type Op,
  type Order,
  type RecoveryPlan
} from "./engine.ts";
import { MachinePanel, OrderPanel, RecoveryPanel, SummaryPanel } from "./Panels.js";
import { DockActions, MobileDock, MobileTopBar, WaitingList } from "./Mobile.js";
import { Plant } from "./Plant.js";
import { Sidebar } from "./Sidebar.js";
import {
  canRedo,
  canUndo,
  createDispatchState,
  dispatchReducer,
  machineToFail,
  snapshotAt,
  type LogEvent
} from "./state.ts";
import { Timeline, type TimelineHandle } from "./Timeline.js";
import { useDrag, type DragSource } from "./useDrag.ts";

type Zoom = "0.8" | "1.4" | "2.4";
type Selection = { type: "order" | "machine"; id: string } | null;

const TICK_MS = 100;

export function DispatchSite() {
  const [state, dispatch] = useReducer(dispatchReducer, undefined, createDispatchState);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>("4");
  const [zoom, setZoom] = useState<Zoom>("1.4");
  const [replay, setReplay] = useState<number | null>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [planId, setPlanId] = useState<string | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  /** Small screens only: the list of waiting orders */
  const [listOpen, setListOpen] = useState(false);
  const wide = useMedia("(min-width: 1280px)");
  const board = useRef<HTMLElement>(null);
  const timeline = useRef<TimelineHandle>(null);
  const grab = useRef(0);

  const time = replay ?? state.now;
  const view = replay === null ? state : snapshotAt(state, replay);
  const shownOps = draft?.ops ?? view.ops;
  const nowMinute = Math.ceil(state.now);
  const openConflicts = useMemo(
    () => findConflicts(state.ops, state.downs, nowMinute),
    [state.ops, state.downs, nowMinute]
  );
  const conflicts = useMemo(
    () => (replay === null ? findConflicts(shownOps, state.downs, nowMinute) : new Map<string, never>()),
    [replay, shownOps, state.downs, nowMinute]
  );
  const metrics = useMemo(() => measure(view.ops, ORDERS), [view.ops]);
  const nextMetrics = useMemo(() => (draft ? measure(draft.ops, ORDERS) : null), [draft]);
  const waiting = ORDERS.filter((order) => !shownOps.some((op) => op.orderId === order.id));
  const failure = openConflicts.size > 0 ? state.downs.findLast((d) => d.until > state.now) : undefined;
  const plans = useMemo(
    () => (failure ? recoveryPlans(state.ops, ORDERS, MACHINES, state.downs, nowMinute) : []),
    [failure, state.ops, state.downs, nowMinute]
  );
  const editable = replay === null;
  const canPlay = editable && !draft && openConflicts.size === 0 && state.now < HORIZON;
  const active = playing && canPlay;

  useEffect(() => {
    if (!active) return;
    const minutes = (Number(speed) * TICK_MS) / 1000;
    const timer = window.setInterval(() => dispatch({ type: "tick", minutes }), TICK_MS);
    return () => window.clearInterval(timer);
  }, [active, speed]);

  const clearDraft = () => {
    setDraft(null);
    setPlanId(null);
  };
  const editOp = (next: Op) => {
    setPlanId(null);
    setSelection({ type: "order", id: next.orderId });
    setDraft(draftForOp(state.ops, next, state.downs, nowMinute));
  };
  /** The op as currently shown, including a draft of the same op */
  const currentOp = (id: string) =>
    (draft?.focusId === id ? draft.ops : state.ops).find((op) => op.id === id);
  const addOrder = (order: Order, from: number, machineId?: string) => {
    setPlanId(null);
    setSelection({ type: "order", id: order.id });
    setDraft({
      title: `排入 ${order.id}`,
      ops: scheduleOrder(state.ops, order, Math.max(nowMinute, from), MACHINES, state.downs, machineId),
      orderId: order.id,
      conflicts: [],
      slot: null,
      shifted: null
    });
  };
  const confirm = () => {
    if (!draft || draft.conflicts.length > 0) return;
    dispatch({
      type: "commit",
      ops: draft.ops,
      text: planId ? `采用方案：${draft.title}` : draft.orderId && !state.ops.some((op) => op.orderId === draft.orderId) ? draft.title : `调整 ${draft.title}`,
      orderId: draft.orderId
    });
    clearDraft();
    if (planId || !wide) setSelection(null);
  };
  const step = (type: "undo" | "redo") => {
    clearDraft();
    dispatch({ type });
  };
  const fail = (machineId: string | null) => {
    if (!machineId) return;
    clearDraft();
    setSelection(null);
    dispatch({ type: "fail", machineId });
    timeline.current?.scrollToMinute(state.now);
  };
  const previewPlan = (plan: RecoveryPlan) => {
    setPlanId(plan.id);
    setSelection(null);
    setDraft({ title: plan.name, ops: plan.ops, conflicts: [], slot: null, shifted: null });
  };
  const showTime = (next: number | null) => {
    clearDraft();
    setPlaying(false);
    setReplay(next);
  };

  const drag = useDrag({
    onStart: (source, from) => {
      clearDraft();
      const op = state.ops.find((item) => item.id === source.id);
      const spot = timeline.current?.locate(from);
      grab.current = op && spot ? spot.minute - op.start : 0;
    },
    onMove: (source: DragSource, point) => {
      const spot = timeline.current?.locate(point);
      if (source.type === "order") {
        const order = ORDERS.find((item) => item.id === source.id);
        if (order && spot) addOrder(order, snap(spot.minute), spot.machineId);
        else setDraft(null);
        return;
      }
      const op = state.ops.find((item) => item.id === source.id);
      if (!op || !spot) return;
      if (source.type === "resize") {
        const duration = Math.max(2 * STEP, Math.min(HORIZON - op.start, snap(spot.minute - op.start)));
        editOp({ ...op, duration });
        return;
      }
      const target = MACHINES.find((m) => m.id === spot.machineId);
      const start = Math.max(nowMinute, Math.min(HORIZON - op.duration, snap(spot.minute - grab.current)));
      editOp({ ...op, start, machineId: target?.stage === op.stage ? target.id : op.machineId });
    },
    onEnd: (source) => {
      if (source.type === "order") return;
      document.querySelector<HTMLElement>(`[data-op="${source.id}"]`)?.focus({ preventScroll: true });
    }
  });

  const nudge = (op: Op, minutes: number) => {
    const from = currentOp(op.id) ?? op;
    const start = Math.max(nowMinute, Math.min(HORIZON - from.duration, from.start + minutes));
    editOp({ ...from, start });
  };
  const switchMachine = (op: Op) => {
    const from = currentOp(op.id) ?? op;
    const other = MACHINES.find((m) => m.stage === op.stage && m.id !== from.machineId);
    if (other) editOp({ ...from, machineId: other.id });
  };
  const onOpKey = (e: KeyboardEvent, op: Op) => {
    if (e.key === "Enter" && draft?.focusId === op.id) {
      e.preventDefault();
      confirm();
      return;
    }
    if (!editable || op.start < state.now) return;
    const size = e.shiftKey ? 30 : STEP;
    if (e.key === "ArrowLeft") nudge(op, -size);
    else if (e.key === "ArrowRight") nudge(op, size);
    else if (e.key === "ArrowUp" || e.key === "ArrowDown") switchMachine(op);
    else return;
    e.preventDefault();
  };

  const shortcuts = useRef<(e: globalThis.KeyboardEvent) => void>(() => {});
  shortcuts.current = (e) => {
    if (cmdOpen) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      step(e.shiftKey ? "redo" : "undo");
    } else if (e.key === "Escape") {
      drag.cancel();
      if (draft) clearDraft();
      else setSelection(null);
    } else if (e.key === " " && e.target === document.body && canPlay) {
      e.preventDefault();
      setPlaying(!playing);
    }
  };
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => shortcuts.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const commands: readonly KouCommandItem[] = [
    { id: "fail", group: "操作", label: "模拟故障", onSelect: () => fail(machineToFail(state)) },
    { id: "now", group: "操作", label: "回到现在", onSelect: () => showTime(null) },
    ...ORDERS.map((order) => ({
      id: order.id,
      group: "工单",
      label: `${order.id} ${order.name}`,
      onSelect: () => {
        setSelection({ type: "order", id: order.id });
        const first = view.ops.find((op) => op.orderId === order.id && endOf(op) > time);
        if (first) timeline.current?.scrollToMinute(first.start);
      }
    })),
    ...MACHINES.map((machine) => ({
      id: machine.id,
      group: "设备",
      label: machine.name,
      onSelect: () => setSelection({ type: "machine", id: machine.id })
    }))
  ];

  const openEvent = (event: LogEvent) => {
    showTime(event.at >= Math.floor(state.now) ? null : event.at);
    if (event.orderId) setSelection({ type: "order", id: event.orderId });
    else if (event.machineId) setSelection({ type: "machine", id: event.machineId });
    timeline.current?.scrollToMinute(event.at);
  };

  const selectedOrder = selection?.type === "order" ? selection.id : null;
  const selectedMachine = selection?.type === "machine" ? selection.id : null;
  const isDown = (id: string) => view.downs.some((d) => d.machineId === id && d.from <= time && d.until > time);
  const runningCount = MACHINES.filter(
    (m) => !isDown(m.id) && view.ops.some((op) => op.machineId === m.id && op.start < time && endOf(op) > time)
  ).length;
  const canFail = editable && openConflicts.size === 0 && machineToFail(state) !== null;
  const dragOrder = drag.active?.source.type === "order" ? drag.active : null;

  const bar: TopBarProps = {
    now: state.now,
    time,
    replaying: replay !== null,
    playing: active,
    canPlay,
    speed,
    metrics,
    nextMetrics,
    output: outputAt(view.ops, ORDERS, time),
    running: `${runningCount} / ${MACHINES.length}`,
    canUndo: editable && canUndo(state),
    canRedo: editable && canRedo(state),
    onPlay: () => setPlaying(!playing),
    onSpeed: setSpeed,
    onReplay: showTime,
    onUndo: () => step("undo"),
    onRedo: () => step("redo"),
    onReset: () => {
      showTime(null);
      setSelection(null);
      dispatch({ type: "reset" });
    },
    onSearch: () => setCmdOpen(true)
  };

  const detail =
    failure && editable && !selection ? (
      <RecoveryPanel plans={plans} machineId={failure.machineId} affected={openConflicts.size} previewId={planId} onPreview={previewPlan} />
    ) : selectedOrder ? (
      <OrderPanel orderId={selectedOrder} ops={shownOps} time={time} editable={editable} onClose={() => setSelection(null)} onNudge={nudge} onSwitch={switchMachine} />
    ) : selectedMachine ? (
      <MachinePanel machineId={selectedMachine} ops={shownOps} downs={view.downs} time={time} canFail={canFail} onClose={() => setSelection(null)} onSelectOrder={(id) => setSelection({ type: "order", id })} onFail={fail} />
    ) : null;
  // On small screens a preview of the whole schedule needs the room, so its panel steps aside
  const panel =
    wide || (draft && draft.focusId === undefined) ? null : listOpen && !selection ? (
      <WaitingList
        orders={waiting}
        editable={editable && openConflicts.size === 0}
        onAdd={(order) => {
          setListOpen(false);
          addOrder(order, nowMinute);
        }}
        onClose={() => setListOpen(false)}
      />
    ) : detail;
  const added = !wide && draft?.orderId && draft.focusId === undefined ? draft.ops.find((op) => op.orderId === draft.orderId) : undefined;
  // Keep what the panel is about in the space above it
  const focusRow =
    selectedMachine ??
    (selectedOrder ? shownOps.find((op) => op.orderId === selectedOrder && endOf(op) > state.now)?.machineId : failure?.machineId);
  const focus = wide || (listOpen && !selection) ? null : panel ? (focusRow ?? null) : draft ? "board" : null;
  useEffect(() => {
    if (focus === null) return;
    const row = focus === "board" ? null : board.current?.querySelector(`[data-machine="${focus}"]`);
    if (row) window.scrollBy({ top: row.getBoundingClientRect().top - window.innerHeight * 0.32, behavior: "smooth" });
    else board.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [focus]);
  useEffect(() => {
    if (added) timeline.current?.scrollToMinute(added.start);
  }, [added?.id, added?.start]);

  const draftBar = draft && nextMetrics ? (
    <DraftBar
      draft={draft}
      before={metrics}
      after={nextMetrics}
      dragging={drag.active !== null}
      onCancel={clearDraft}
      onConfirm={confirm}
      onSlot={() => {
        const op = draft.ops.find((item) => item.id === draft.focusId);
        if (op && draft.slot !== null) editOp({ ...op, start: draft.slot });
      }}
      onShift={() => {
        if (draft.shifted) setDraft({ ...draft, ops: draft.shifted, conflicts: [], slot: null, shifted: null });
      }}
    />
  ) : null;

  return (
    <div className={wide ? "kou-shell h-dvh flex" : "kou-shell min-h-dvh"}>
      {wide ? <Sidebar
        orders={waiting}
        selectedOrder={selectedOrder}
        editable={editable && openConflicts.size === 0}
        canFail={canFail}
        onSelect={(id) => setSelection({ type: "order", id })}
        onAuto={(order) => addOrder(order, nowMinute)}
        onDrag={drag.begin}
        onFail={() => fail(machineToFail(state))}
      /> : null}
      <div className={`kou-viewport kou-on-canvas flex-1 min-w-0 flex flex-col ${wide ? "overflow-hidden" : "!m-0 !rounded-none min-h-dvh"}`}
        style={wide ? undefined : { paddingBottom: panel ? "calc(44dvh + 72px)" : 72 }}
      >
        {wide ? <TopBar {...bar} /> : <MobileTopBar {...bar} />}
        <div className={`flex-1 min-h-0 flex ${wide ? "" : "flex-col"}`}>
          <main className="flex-1 min-w-0 xl:overflow-y-auto px-4 sm:px-6 py-5">
            <section aria-label="产线图">
              <Plant
                ops={view.ops}
                downs={view.downs}
                time={time}
                selectedOrder={selectedOrder}
                selectedMachine={selectedMachine}
                onSelectOrder={(id) => setSelection({ type: "order", id })}
                onSelectMachine={(id) => setSelection({ type: "machine", id })}
              />
            </section>
            <section ref={board} aria-label="排产时间轴" className="mt-6 scroll-mt-28">
              <div className="min-h-10 pb-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
                {wide && draftBar ? draftBar : (
                  <>
                    <h2 className="text-sm font-semibold">排产</h2>
                    <span className="hidden sm:inline mr-auto" style={{ color: "var(--ink-3)" }}>
                      {replay !== null ? "正在回放，不能修改" : "拖动换时间或设备，拖右边缘改时长"}
                    </span>
                    <KouSegmented
                      value={zoom}
                      onChange={setZoom}
                      options={[{ value: "0.8", label: "全天" }, { value: "1.4", label: "标准" }, { value: "2.4", label: "放大" }]}
                    />
                  </>
                )}
              </div>
              <Timeline
                ref={timeline}
                ops={shownOps}
                savedOps={draft ? state.ops : null}
                downs={view.downs}
                time={time}
                scale={Number(zoom)}
                late={(nextMetrics ?? metrics).late}
                conflicts={conflicts}
                selectedOrder={selectedOrder}
                selectedMachine={selectedMachine}
                editable={editable}
                animated={drag.active === null && (planId !== null || draft === null)}
                onSelectOp={(op) => setSelection({ type: "order", id: op.orderId })}
                onSelectMachine={(id) => setSelection({ type: "machine", id })}
                onDrag={drag.begin}
                onKey={onOpKey}
              />
              {wide ? null : (
                <div className="pt-3">
                  <ReplaySlider now={state.now} time={time} onReplay={showTime} className="flex-1 min-w-0" />
                </div>
              )}
            </section>
          </main>
          <aside aria-label={wide ? "详情" : "今日产量"} className={`shrink-0 py-5 text-[13px] ${wide ? "w-[320px] overflow-y-auto px-5" : "px-4 sm:px-6"}`} style={wide ? { borderLeft: "1px solid var(--rule)" } : undefined}>
            {(wide && detail) || <SummaryPanel ops={view.ops} time={time} />}
          </aside>
        </div>
        <EventBar events={state.events} onOpen={openEvent} />
      </div>
      {wide ? null : (
        <MobileDock panel={panel}>
          {draftBar ?? (replay !== null ? (
            <>
              <span className="flex-1">正在回放 {clock(replay)}，不能修改</span>
              <KouButton onClick={() => showTime(null)}>回到现在</KouButton>
            </>
          ) : (
            <DockActions
              waiting={waiting.length}
              canFail={canFail}
              listOpen={listOpen}
              onList={() => {
                setSelection(null);
                setListOpen(!listOpen);
              }}
              onFail={() => {
                setListOpen(false);
                fail(machineToFail(state));
              }}
            />
          ))}
        </MobileDock>
      )}
      {dragOrder ? (
        <span
          className="fixed z-50 px-2.5 py-1 text-xs font-semibold pointer-events-none"
          style={{ left: dragOrder.point.x + 12, top: dragOrder.point.y + 12, backgroundColor: "var(--accent)", color: "var(--accent-fg)", borderRadius: "var(--chip-radius)" }}
        >
          {dragOrder.source.id}
        </span>
      ) : null}
      <KouCommandDialog open={cmdOpen} onOpenChange={setCmdOpen} items={commands} placeholder="搜索工单或设备" />
    </div>
  );
}
