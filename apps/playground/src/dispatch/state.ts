import {
  HORIZON,
  changedOps,
  endOf,
  findConflicts,
  finishOf,
  splitAtFailure,
  type Downtime,
  type Op
} from "./engine.ts";
import { INITIAL_OPS, REPAIR_MINUTES, START_TIME } from "./data.ts";

export interface Snapshot {
  at: number;
  ops: readonly Op[];
  downs: readonly Downtime[];
}

export interface LogEvent {
  id: number;
  at: number;
  text: string;
  alert?: boolean;
  orderId?: string;
  machineId?: string;
}

export interface DispatchState {
  now: number;
  ops: readonly Op[];
  downs: readonly Downtime[];
  /** What the plan looked like at each change, for replay */
  snapshots: readonly Snapshot[];
  events: readonly LogEvent[];
  past: readonly (readonly Op[])[];
  future: readonly (readonly Op[])[];
}

export type DispatchAction =
  | { type: "tick"; minutes: number }
  | { type: "commit"; ops: readonly Op[]; text: string; orderId?: string }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "fail"; machineId: string }
  | { type: "reset" };

type NewEvent = Omit<LogEvent, "id">;

function log(events: readonly LogEvent[], added: readonly NewEvent[]): readonly LogEvent[] {
  return [...events, ...added.map((event, i) => ({ ...event, id: events.length + i + 1 }))];
}

function withPlan(state: DispatchState, ops: readonly Op[], event: NewEvent): DispatchState {
  return {
    ...state,
    ops,
    snapshots: [...state.snapshots, { at: state.now, ops, downs: state.downs }],
    events: log(state.events, [event])
  };
}

/** A plan can only come back if it agrees about work that has already started. */
function agreesOnPast(a: readonly Op[], b: readonly Op[], now: number) {
  const started = (ops: readonly Op[]) => ops.filter((op) => op.start < now);
  return changedOps(started(a), started(b)).length === 0 && started(a).length === started(b).length;
}

export function canUndo(state: DispatchState) {
  const target = state.past.at(-1);
  return target !== undefined && agreesOnPast(target, state.ops, state.now);
}

export function canRedo(state: DispatchState) {
  const target = state.future.at(-1);
  return (
    target !== undefined &&
    agreesOnPast(target, state.ops, state.now) &&
    findConflicts(target, state.downs, state.now).size === 0
  );
}

function tick(state: DispatchState, minutes: number): DispatchState {
  if (findConflicts(state.ops, state.downs, state.now).size > 0) return state;
  const now = Math.min(HORIZON, state.now + minutes);
  const added: NewEvent[] = [];
  for (const orderId of new Set(state.ops.map((op) => op.orderId))) {
    const finish = finishOf(state.ops, orderId);
    if (finish > state.now && finish <= now) added.push({ at: finish, text: `${orderId} 全部完工`, orderId });
  }
  for (const down of state.downs) {
    if (down.until > state.now && down.until <= now) {
      added.push({ at: down.until, text: `${down.machineId} 修复，恢复可用`, machineId: down.machineId });
    }
  }
  added.sort((a, b) => a.at - b.at);
  return { ...state, now, events: added.length > 0 ? log(state.events, added) : state.events };
}

function fail(state: DispatchState, machineId: string): DispatchState {
  const at = Math.ceil(state.now);
  const down: Downtime = { machineId, from: at, until: at + REPAIR_MINUTES };
  const downs = [...state.downs, down];
  const ops = splitAtFailure(state.ops, machineId, at);
  const affected = new Set(
    ops
      .filter((op) => op.machineId === machineId && op.start < down.until && endOf(op) > at)
      .map((op) => op.orderId)
  );
  return withPlan({ ...state, now: at, downs, past: [], future: [] }, ops, {
    at,
    text: `${machineId} 停机，影响 ${affected.size} 张工单`,
    alert: true,
    machineId
  });
}

export function dispatchReducer(state: DispatchState, action: DispatchAction): DispatchState {
  switch (action.type) {
    case "tick":
      return tick(state, action.minutes);
    case "commit":
      return withPlan({ ...state, past: [...state.past, state.ops], future: [] }, action.ops, {
        at: state.now,
        text: action.text,
        orderId: action.orderId
      });
    case "undo": {
      const target = state.past.at(-1);
      if (!target || !canUndo(state)) return state;
      return withPlan(
        { ...state, past: state.past.slice(0, -1), future: [...state.future, state.ops] },
        target,
        { at: state.now, text: "撤销上一步" }
      );
    }
    case "redo": {
      const target = state.future.at(-1);
      if (!target || !canRedo(state)) return state;
      return withPlan(
        { ...state, future: state.future.slice(0, -1), past: [...state.past, state.ops] },
        target,
        { at: state.now, text: "重做上一步" }
      );
    }
    case "fail":
      return fail(state, action.machineId);
    case "reset":
      return createDispatchState();
  }
}

export function snapshotAt(state: DispatchState, time: number): Snapshot {
  return state.snapshots.findLast((item) => item.at <= time) ?? state.snapshots[0];
}

/** Prefers the press with the most work left, because that is where a stop hurts most. */
export function machineToFail(state: DispatchState): string | null {
  const running = state.ops
    .filter(
      (op) =>
        op.start < state.now &&
        endOf(op) > state.now + 1 &&
        !state.downs.some((d) => d.machineId === op.machineId && d.until > state.now)
    )
    .sort((x, y) => endOf(y) - endOf(x));
  return (running.find((op) => op.stage === "press") ?? running[0])?.machineId ?? null;
}

export function createDispatchState(): DispatchState {
  const start: DispatchState = {
    now: 0,
    ops: INITIAL_OPS,
    downs: [],
    snapshots: [{ at: 0, ops: INITIAL_OPS, downs: [] }],
    events: [],
    past: [],
    future: []
  };
  return tick(start, START_TIME);
}
