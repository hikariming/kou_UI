import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type KeyboardEvent,
  type PointerEvent
} from "react";
import { MACHINES } from "./data.ts";
import {
  HORIZON,
  STAGE_NAMES,
  changedOps,
  clock,
  endOf,
  type Conflict,
  type Downtime,
  type Op
} from "./engine.ts";
import type { DragPoint, DragSource } from "./useDrag.ts";

const LABEL = 76;
const AXIS = 26;
const HOURS = Array.from({ length: HORIZON / 60 + 1 }, (_, i) => i * 60);

export interface TimelineHandle {
  /** The time and machine under the pointer, or null outside the timeline */
  locate: (point: DragPoint) => { minute: number; machineId: string } | null;
  scrollToMinute: (minute: number) => void;
}

export interface TimelineProps {
  ops: readonly Op[];
  /** The saved plan, drawn as outlines while a draft is shown */
  savedOps: readonly Op[] | null;
  downs: readonly Downtime[];
  time: number;
  scale: number;
  rowHeight?: number;
  /** Slide blocks to their new places when the plan changes */
  animated?: boolean;
  late: readonly string[];
  conflicts: ReadonlyMap<string, readonly Conflict[]>;
  selectedOrder: string | null;
  selectedMachine: string | null;
  editable: boolean;
  onSelectOp: (op: Op) => void;
  onSelectMachine: (id: string) => void;
  onDrag: (e: PointerEvent<HTMLElement>, source: DragSource) => void;
  onKey: (e: KeyboardEvent, op: Op) => void;
}

const rowOf = (machineId: string) => MACHINES.findIndex((m) => m.id === machineId);

export const Timeline = forwardRef<TimelineHandle, TimelineProps>(function Timeline(props, ref) {
  const { ops, savedOps, downs, time, scale, late, conflicts, selectedOrder, selectedMachine, editable, rowHeight: ROW = 44, animated = false } = props;
  const scrollRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const width = LABEL + HORIZON * scale;
  const toX = (minute: number) => LABEL + minute * scale;
  const moved = useMemo(
    () => new Set(savedOps ? changedOps(savedOps, ops).map((op) => op.id) : []),
    [savedOps, ops]
  );

  const scrollToMinute = (minute: number) => {
    const box = scrollRef.current;
    if (box) box.scrollLeft = minute * scale - (box.clientWidth - LABEL) * 0.3;
  };

  useImperativeHandle(ref, () => ({
    locate: ({ x, y }) => {
      const box = scrollRef.current;
      const grid = gridRef.current;
      if (!box || !grid) return null;
      const view = box.getBoundingClientRect();
      if (x < view.left + LABEL || x > view.right || y < view.top || y > view.bottom) return null;
      if (x > view.right - 36) box.scrollLeft += 14;
      if (x < view.left + LABEL + 36) box.scrollLeft -= 14;
      const origin = grid.getBoundingClientRect();
      const row = Math.floor((y - origin.top - AXIS) / ROW);
      return {
        minute: (x - origin.left - LABEL) / scale,
        machineId: MACHINES[Math.max(0, Math.min(MACHINES.length - 1, row))].id
      };
    },
    scrollToMinute
  }));

  // Keep "now" in view when the zoom changes
  useEffect(() => scrollToMinute(time), [scale]);

  return (
    <div ref={scrollRef} className="overflow-x-auto" style={{ overscrollBehaviorX: "contain" }}>
      <div ref={gridRef} className="relative select-none" style={{ width, height: AXIS + ROW * MACHINES.length }}>
        {HOURS.map((minute) => (
          <div key={minute} aria-hidden="true">
            <span
              className="absolute top-1.5 text-xs kou-tabular -translate-x-1/2"
              style={{ left: toX(minute), color: "var(--ink-3)" }}
            >
              {minute % 120 === 0 || scale > 1 ? clock(minute) : null}
            </span>
            <span className="absolute bottom-0 w-px" style={{ left: toX(minute), top: AXIS, backgroundColor: "var(--rule)" }} />
          </div>
        ))}

        <div className="absolute left-0 top-0" style={{ width, height: AXIS }}>
          <div className="sticky left-0 h-full" style={{ width: LABEL - 18, backgroundColor: "var(--vp-bg)" }} />
        </div>

        {MACHINES.map((machine, row) => (
          <div
            key={machine.id}
            data-machine={machine.id}
            className="absolute left-0"
            style={{
              top: AXIS + row * ROW,
              width,
              height: ROW,
              borderTop: `1px solid ${row % 2 === 0 ? "var(--rule-strong)" : "var(--rule)"}`,
              backgroundColor: selectedMachine === machine.id ? "var(--vp-well)" : undefined
            }}
          >
            <button
              type="button"
              onClick={() => props.onSelectMachine(machine.id)}
              className="sticky left-0 z-20 h-full pl-1 text-left text-xs font-semibold cursor-pointer kou-tabular"
              style={{ width: LABEL, backgroundColor: "var(--vp-bg)" }}
              aria-label={`查看${machine.name}`}
            >
              {machine.id}
            </button>
          </div>
        ))}

        {downs.map((down) => (
          <div
            key={`${down.machineId}-${down.from}`}
            className="absolute flex items-center px-2 text-xs font-medium pointer-events-none"
            style={{
              left: toX(down.from),
              width: (down.until - down.from) * scale,
              top: AXIS + rowOf(down.machineId) * ROW + 1,
              height: ROW - 1,
              color: "var(--mark-alert)",
              background:
                "repeating-linear-gradient(135deg, color-mix(in srgb, var(--mark-alert) 20%, transparent) 0 5px, transparent 5px 10px)"
            }}
          >
            停机
          </div>
        ))}

        {savedOps?.filter((op) => moved.has(op.id)).map((op) => (
          <div
            key={`saved-${op.id}`}
            className="absolute pointer-events-none"
            style={{
              left: toX(op.start),
              width: Math.max(4, op.duration * scale - 2),
              top: AXIS + rowOf(op.machineId) * ROW + 5,
              height: ROW - 9,
              border: "1px dashed var(--ink-3)",
              borderRadius: "var(--chip-radius)"
            }}
          />
        ))}

        {ops.map((op) => {
          const end = endOf(op);
          const done = end <= time;
          const running = op.start < time && !done;
          const canMove = editable && op.start >= time;
          const conflict = conflicts.has(op.id);
          const selected = op.orderId === selectedOrder;
          const solid = moved.has(op.id);
          const background = conflict
            ? "color-mix(in srgb, var(--mark-alert) 16%, var(--vp-bg))"
            : solid
                ? "var(--accent)"
              : done
                ? "var(--vp-well)"
                : "var(--accent-soft)";
          return (
            <button
              key={op.id}
              type="button"
              data-op={op.id}
              aria-pressed={selected}
              aria-label={`${op.orderId} ${STAGE_NAMES[op.stage]}，${op.machineId}，${clock(op.start)} 到 ${clock(end)}${conflict ? "，有冲突" : ""}`}
              title={`${op.orderId} ${STAGE_NAMES[op.stage]} ${clock(op.start)}–${clock(end)}`}
              onClick={() => props.onSelectOp(op)}
              onKeyDown={(e) => props.onKey(e, op)}
              onPointerDown={canMove ? (e) => props.onDrag(e, { type: "move", id: op.id }) : undefined}
              className={`absolute z-10 px-1.5 text-left text-xs font-medium kou-tabular overflow-hidden whitespace-nowrap ${
                canMove ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
              }`}
              style={{
                left: toX(op.start),
                width: Math.max(4, op.duration * scale - 2),
                top: AXIS + rowOf(op.machineId) * ROW + 5,
                height: ROW - 9,
                borderRadius: "var(--chip-radius)",
                background,
                color: conflict
                  ? "var(--mark-alert)"
                  : solid
                    ? "var(--accent-fg)"
                    : done
                      ? "var(--ink-3)"
                      : "var(--accent-ink)",
                border: `1px solid ${conflict ? "var(--mark-alert)" : running ? "var(--accent)" : "transparent"}`,
                outline: selected ? "2px solid var(--ink-1)" : undefined,
                outlineOffset: 1,
                opacity: selectedOrder && !selected && !conflict ? 0.38 : 1,
                transition: animated
                  ? "left 0.5s cubic-bezier(0.3, 0, 0.1, 1), top 0.5s cubic-bezier(0.3, 0, 0.1, 1), width 0.5s cubic-bezier(0.3, 0, 0.1, 1), background-color 0.2s ease, opacity 0.15s ease"
                  : "background-color 0.2s ease, opacity 0.15s ease",
                transitionDelay: animated ? `${Math.max(0, Math.min(160, (op.start - time) * 0.4))}ms` : undefined
              }}
            >
              {op.duration * scale > 34 ? op.orderId.slice(3) : null}
              {late.includes(op.orderId) && op.stage === "assemble" ? " 延误" : ""}
              {running ? (
                <span
                  aria-hidden="true"
                  className="absolute left-0 bottom-0 h-1"
                  style={{ width: `${((time - op.start) / op.duration) * 100}%`, backgroundColor: "var(--accent)" }}
                />
              ) : null}
              {canMove ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 right-0 w-2 cursor-ew-resize"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    props.onDrag(e, { type: "resize", id: op.id });
                  }}
                />
              ) : null}
            </button>
          );
        })}

        <div
          className="absolute bottom-0 z-10 w-0.5 pointer-events-none"
          style={{ left: toX(time) - 1, top: AXIS - 6, backgroundColor: "var(--ink-1)" }}
        />
      </div>
    </div>
  );
});
