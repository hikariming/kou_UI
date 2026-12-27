import { useEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from "react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { KouButton, useKouTheme } from "@kou-ui/react";
import { accentForMode, createThemeTokens } from "@kou-ui/tokens";
import { DraftBar } from "../dispatch/Bars.js";
import { MACHINES, ORDERS } from "../dispatch/data.ts";
import { draftForOp, type Draft } from "../dispatch/draft.ts";
import {
  HORIZON,
  STEP,
  bestPlan,
  clock,
  findConflicts,
  measure,
  recoveryPlans,
  snap,
  type Op,
  type RecoveryPlan
} from "../dispatch/engine.ts";
import { Plant } from "../dispatch/Plant.js";
import { createDispatchState, dispatchReducer, machineToFail } from "../dispatch/state.ts";
import { Timeline, type TimelineHandle } from "../dispatch/Timeline.js";
import { useDrag } from "../dispatch/useDrag.ts";
import { useCount } from "./useCount.ts";

type Phase = "run" | "down" | "plan" | "after";

/** The story, about 12 seconds long: [what happens, how long it stays] */
const STORY: Readonly<Record<Phase, { next: Phase; ms: number }>> = {
  run: { next: "down", ms: 2600 },
  down: { next: "plan", ms: 2800 },
  plan: { next: "after", ms: 3000 },
  after: { next: "run", ms: 3800 }
};
const TICK_MS = 100;
const MINUTES_PER_TICK = 0.5;

function useVisible(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return visible;
}

/** The dispatch board playing its own story. Touch anything and it is yours. */
export function LiveStage() {
  const [state, dispatch] = useReducer(dispatchReducer, undefined, createDispatchState);
  const [auto, setAuto] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [phase, setPhase] = useState<Phase>("run");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [planId, setPlanId] = useState<string | null>(null);
  const [order, setOrder] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const timeline = useRef<TimelineHandle>(null);
  const grab = useRef(0);
  const visible = useVisible(rootRef);
  const { accent } = useKouTheme();
  // Always dark, but with the accent the visitor picked
  const skin = useMemo(
    () => createThemeTokens({ sidebar: "#0e0f12", canvas: "#111317", accent: accentForMode(accent, "dark"), shellMode: "flush" }) as unknown as CSSProperties,
    [accent]
  );

  const now = Math.ceil(state.now);
  const shownOps = draft?.ops ?? state.ops;
  const openConflicts = useMemo(() => findConflicts(state.ops, state.downs, now), [state.ops, state.downs, now]);
  const conflicts = useMemo(() => findConflicts(shownOps, state.downs, now), [shownOps, state.downs, now]);
  const metrics = useMemo(() => measure(state.ops, ORDERS), [state.ops]);
  const nextMetrics = useMemo(() => (draft ? measure(draft.ops, ORDERS) : null), [draft]);
  const failed = openConflicts.size > 0;
  const down = state.downs.findLast((item) => item.until > state.now);
  const plans = useMemo(
    () => (failed ? recoveryPlans(state.ops, ORDERS, MACHINES, state.downs, now) : []),
    [failed, state.ops, state.downs, now]
  );
  // Until a plan is chosen, show what happens if nobody acts
  const rate = nextMetrics?.rate ?? (failed ? (plans.find((plan) => plan.id === "wait")?.metrics.rate ?? metrics.rate) : metrics.rate);
  const shownRate = useCount(rate);

  const preview = (plan: RecoveryPlan) => {
    setPlanId(plan.id);
    setDraft({ title: plan.name, ops: plan.ops, conflicts: [], slot: null, shifted: null });
  };
  const clear = () => {
    setDraft(null);
    setPlanId(null);
  };
  const commit = () => {
    if (!draft || draft.conflicts.length > 0) return;
    dispatch({ type: "commit", ops: draft.ops, text: draft.title });
    clear();
  };
  const restart = () => {
    clear();
    setOrder(null);
    dispatch({ type: "reset" });
    setPhase("run");
  };
  const takeOver = () => {
    if (!auto) return;
    setAuto(false);
    if (planId === null) setDraft(null);
  };

  const advance = useRef(() => {});
  advance.current = () => {
    if (phase === "run") {
      const machineId = machineToFail(state);
      if (machineId) dispatch({ type: "fail", machineId });
    } else if (phase === "down") {
      const best = bestPlan(plans);
      if (best) preview(best);
    } else if (phase === "plan") commit();
    else return restart();
    setPhase(STORY[phase].next);
  };

  const playing = auto && visible;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => advance.current(), STORY[phase].ms);
    return () => window.clearTimeout(timer);
  }, [playing, phase]);

  const ticking = playing && (phase === "run" || phase === "after");
  useEffect(() => {
    if (!ticking) return;
    const timer = window.setInterval(() => dispatch({ type: "tick", minutes: MINUTES_PER_TICK }), TICK_MS);
    return () => window.clearInterval(timer);
  }, [ticking]);

  const edit = (next: Op) => {
    setPlanId(null);
    setOrder(next.orderId);
    setDraft(draftForOp(state.ops, next, state.downs, now));
  };
  const place = (op: Op, start: number, machineId = op.machineId) =>
    edit({ ...op, machineId, start: Math.max(now, Math.min(HORIZON - op.duration, start)) });

  const drag = useDrag({
    onStart: (source, from) => {
      takeOver();
      clear();
      const op = state.ops.find((item) => item.id === source.id);
      const spot = timeline.current?.locate(from);
      grab.current = op && spot ? spot.minute - op.start : 0;
    },
    onMove: (source, point) => {
      const op = state.ops.find((item) => item.id === source.id);
      const spot = timeline.current?.locate(point);
      if (!op || !spot) return;
      if (source.type === "resize") {
        edit({ ...op, duration: Math.max(2 * STEP, Math.min(HORIZON - op.start, snap(spot.minute - op.start))) });
        return;
      }
      const target = MACHINES.find((machine) => machine.id === spot.machineId);
      place(op, snap(spot.minute - grab.current), target?.stage === op.stage ? target.id : op.machineId);
    },
    onEnd: () => {}
  });

  const onKey = (e: KeyboardEvent, op: Op) => {
    const from = draft?.focusId === op.id ? (draft.ops.find((item) => item.id === op.id) ?? op) : op;
    if (e.key === "Escape") clear();
    else if (e.key === "Enter" && draft?.focusId === op.id) commit();
    else if (op.start >= state.now && e.key === "ArrowLeft") place(from, from.start - STEP);
    else if (op.start >= state.now && e.key === "ArrowRight") place(from, from.start + STEP);
    else return;
    takeOver();
    e.preventDefault();
  };

  const story = failed
    ? draft && planId
      ? { title: `${draft.title}：准时率回到 ${rate}%`, alert: false }
      : { title: `${down?.machineId ?? "设备"} 停机，${openConflicts.size} 道工序受影响`, alert: true }
    : down
      ? { title: `已重新排好，${down.machineId} 预计 ${clock(down.until)} 修好`, alert: false }
      : { title: "8 台设备正常运行", alert: false };
  const best = bestPlan(plans);

  return (
    <div ref={rootRef} style={skin} className="stage kou-on-canvas" aria-label="产线调度台演示" role="region">
      <header className="min-h-14 px-5 py-2 flex items-center gap-3 sm:gap-4 text-[13px]" style={{ borderBottom: "1px solid var(--rule)" }}>
        <time className="w-12 text-base font-semibold kou-tabular">{clock(state.now)}</time>
        {draft && nextMetrics && !auto ? (
          <DraftBar
            draft={draft}
            before={metrics}
            after={nextMetrics}
            dragging={drag.active !== null}
            onCancel={clear}
            onConfirm={commit}
            onSlot={() => {
              const op = draft.ops.find((item) => item.id === draft.focusId);
              if (op && draft.slot !== null) edit({ ...op, start: draft.slot });
            }}
            onShift={() => {
              if (draft.shifted) setDraft({ ...draft, ops: draft.shifted, conflicts: [], slot: null, shifted: null });
            }}
          />
        ) : (
          <>
            <span className="w-2 h-2 shrink-0 rounded-full" style={{ backgroundColor: story.alert ? "var(--mark-alert)" : "var(--accent)" }} />
            <span className="flex-1 min-w-0 truncate" style={{ color: story.alert ? "var(--mark-alert)" : "var(--ink-1)" }}>{story.title}</span>
          </>
        )}
        <button
          type="button"
          onClick={() => {
            if (auto) setAuto(false);
            else {
              restart();
              setAuto(true);
            }
          }}
          aria-label={auto ? "暂停演示" : "播放演示"}
          className="kou-btn-ghost h-8 px-2.5 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          {auto ? <Pause size={14} /> : <Play size={14} />}
          <span className="hidden sm:inline">{auto ? "暂停演示" : "播放演示"}</span>
        </button>
        <a href="./dispatch/" className="kou-btn-ghost h-8 px-2.5 hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap">
          打开调度台
          <ArrowUpRight size={14} />
        </a>
      </header>

      <div className="flex flex-col lg:flex-row">
        <aside className="lg:order-2 lg:w-[272px] shrink-0 p-5 flex flex-col gap-5 text-[13px]" style={{ borderLeft: "1px solid var(--rule)" }}>
          <div>
            <div style={{ color: "var(--ink-2)" }}>{failed && !draft ? "准时率，如果不处理" : "准时率"}</div>
            <div className="mt-1 stage-number kou-tabular" style={{ color: failed && !draft ? "var(--mark-alert)" : "var(--ink-1)" }}>
              {shownRate}
              <span className="pl-1 text-2xl font-medium" style={{ color: "var(--ink-3)" }}>%</span>
            </div>
          </div>
          <div className="hidden lg:block min-h-[238px]">
            {failed ? (
              <div className="space-y-2">
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    disabled={!plan.valid}
                    aria-pressed={planId === plan.id}
                    onClick={() => {
                      setAuto(false);
                      preview(plan);
                    }}
                    className="stage-plan"
                  >
                    <span className="flex justify-between gap-3 font-medium">
                      {plan.name}
                      <span className="kou-tabular">{plan.metrics.rate}%</span>
                    </span>
                    <span className="flex justify-between gap-3 text-xs" style={{ color: "var(--ink-2)" }}>
                      延误 {plan.metrics.late.length} 张
                      {best?.id === plan.id ? <span>推荐</span> : null}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <dl>
                {[
                  ["在排工单", `${new Set(state.ops.map((op) => op.orderId)).size} 张`],
                  ["延误", `${metrics.late.length} 张`],
                  ["运行设备", `${MACHINES.length - (down ? 1 : 0)} / ${MACHINES.length}`]
                ].map(([label, value]) => (
                  <div key={label} className="py-2.5 flex justify-between" style={{ borderBottom: "1px solid var(--rule)" }}>
                    <dt style={{ color: "var(--ink-2)" }}>{label}</dt>
                    <dd className="font-medium kou-tabular">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <p className="hidden lg:block mt-auto text-xs" style={{ color: "var(--ink-3)" }}>
            {auto ? "可以直接拖动时间轴上的工单" : "已暂停，由你操作"}
          </p>
        </aside>

        <div className="flex-1 min-w-0 px-5 pb-4 pt-2 md:pt-0">
          <div className="hidden md:block pt-4 -mb-1">
            <Plant ops={state.ops} downs={state.downs} time={state.now} selectedOrder={order} selectedMachine={null} onSelectOrder={(id) => { takeOver(); setOrder(id === order ? null : id); }} onSelectMachine={takeOver} />
          </div>
          <Timeline
            ref={timeline}
            ops={shownOps}
            savedOps={draft ? state.ops : null}
            downs={state.downs}
            time={state.now}
            scale={1.4}
            rowHeight={30}
            animated={drag.active === null}
            late={(nextMetrics ?? metrics).late}
            conflicts={conflicts}
            selectedOrder={order}
            selectedMachine={null}
            editable
            onSelectOp={(op) => {
              takeOver();
              setOrder(op.orderId === order && !draft ? null : op.orderId);
            }}
            onSelectMachine={takeOver}
            onDrag={drag.begin}
            onKey={onKey}
          />
        </div>
      </div>
      {!auto && failed && !draft ? (
        <div className="lg:hidden px-5 pb-5 flex flex-wrap gap-2">
          {plans.filter((plan) => plan.valid).map((plan) => <KouButton key={plan.id} size="sm" onClick={() => preview(plan)}>{`${plan.name} ${plan.metrics.rate}%`}</KouButton>)}
        </div>
      ) : null}
    </div>
  );
}
