/** Scheduling rules for the dispatch demo. Pure functions; time is in minutes after 08:00. */

export type StageId = "cut" | "press" | "weld" | "assemble";

export interface Machine {
  id: string;
  name: string;
  stage: StageId;
}

export interface Order {
  id: string;
  name: string;
  qty: number;
  due: number;
  /** 1 is the most urgent */
  priority: 1 | 2 | 3;
  minutes: Readonly<Record<StageId, number>>;
}

export interface Op {
  id: string;
  orderId: string;
  stage: StageId;
  /** Position in the order's process; a later op cannot start before an earlier one ends */
  seq: number;
  machineId: string;
  start: number;
  duration: number;
}

export interface Downtime {
  machineId: string;
  from: number;
  until: number;
}

export type ConflictKind = "overlap" | "down" | "upstream" | "downstream" | "horizon";

export interface Conflict {
  kind: ConflictKind;
  otherId?: string;
}

export interface Metrics {
  /** Share of scheduled orders that finish by their due time, 0-100 */
  rate: number;
  late: readonly string[];
}

export const HORIZON = 1080;
export const STEP = 5;
export const STAGES: readonly StageId[] = ["cut", "press", "weld", "assemble"];
export const STAGE_NAMES: Readonly<Record<StageId, string>> = {
  cut: "下料",
  press: "冲压",
  weld: "焊接",
  assemble: "装配"
};

export const endOf = (op: Op) => op.start + op.duration;
export const snap = (minute: number) => Math.round(minute / STEP) * STEP;

export function clock(minute: number) {
  const total = Math.floor(minute) + 8 * 60;
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(Math.floor(total / 60) % 24)}:${two(total % 60)}`;
}

export function chainOf(ops: readonly Op[], orderId: string) {
  return ops.filter((op) => op.orderId === orderId).sort((a, b) => a.seq - b.seq);
}

const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) =>
  aStart < bEnd && bStart < aEnd;

export function conflictsOf(
  op: Op,
  ops: readonly Op[],
  downs: readonly Downtime[]
): readonly Conflict[] {
  const found: Conflict[] = [];
  const end = endOf(op);
  if (end > HORIZON) found.push({ kind: "horizon" });
  if (downs.some((d) => d.machineId === op.machineId && overlaps(op.start, end, d.from, d.until))) {
    found.push({ kind: "down" });
  }
  for (const other of ops) {
    if (other.id === op.id) continue;
    if (other.machineId === op.machineId && overlaps(op.start, end, other.start, endOf(other))) {
      found.push({ kind: "overlap", otherId: other.id });
    }
    if (other.orderId !== op.orderId) continue;
    if (other.seq < op.seq && endOf(other) > op.start) {
      found.push({ kind: "upstream", otherId: other.id });
    }
    if (other.seq > op.seq && other.start < end) {
      found.push({ kind: "downstream", otherId: other.id });
    }
  }
  return found;
}

/** Problems with work that has not started yet. */
export function findConflicts(ops: readonly Op[], downs: readonly Downtime[], now: number) {
  const result = new Map<string, readonly Conflict[]>();
  for (const op of ops) {
    if (op.start < now) continue;
    const conflicts = conflictsOf(op, ops, downs);
    if (conflicts.length > 0) result.set(op.id, conflicts);
  }
  return result;
}

interface Span {
  start: number;
  end: number;
}

function busySpans(ops: readonly Op[], downs: readonly Downtime[], machineId: string): Span[] {
  return [
    ...ops.filter((op) => op.machineId === machineId).map((op) => ({ start: op.start, end: endOf(op) })),
    ...downs.filter((d) => d.machineId === machineId).map((d) => ({ start: d.from, end: d.until }))
  ].sort((a, b) => a.start - b.start);
}

export function earliestStart(busy: readonly Span[], from: number, duration: number) {
  let start = from;
  for (const span of busy) {
    if (span.end <= start) continue;
    if (span.start >= start + duration) break;
    start = span.end;
  }
  return start;
}

/** Slots further away than this are not worth suggesting */
const MAX_SLOT_DISTANCE = 180;

/** The free slot closest to where the op was dropped, without moving anything else. */
export function nearestSlot(
  op: Op,
  ops: readonly Op[],
  downs: readonly Downtime[],
  now: number
): number | null {
  const others = ops.filter((other) => other.id !== op.id);
  const chain = chainOf(others, op.orderId);
  const low = Math.max(
    Math.ceil(now),
    ...chain.filter((other) => other.seq < op.seq).map(endOf)
  );
  const high = Math.min(
    HORIZON,
    ...chain.filter((other) => other.seq > op.seq).map((other) => other.start)
  );
  let best: number | null = null;
  let cursor = low;
  const consider = (gapEnd: number) => {
    const last = Math.min(gapEnd, high) - op.duration;
    if (last < cursor) return;
    const start = Math.max(cursor, Math.min(op.start, last));
    if (best === null || Math.abs(start - op.start) < Math.abs(best - op.start)) best = start;
  };
  for (const span of busySpans(others, downs, op.machineId)) {
    consider(span.start);
    cursor = Math.max(cursor, span.end);
  }
  consider(high);
  return best !== null && Math.abs(best - op.start) <= MAX_SLOT_DISTANCE ? best : null;
}

export interface ReplanOptions {
  now: number;
  downs: readonly Downtime[];
  /** Ops that keep their place, besides those already started */
  fixedIds?: ReadonlySet<string>;
  compare: (a: Op, b: Op) => number;
  earliest: (op: Op) => number;
  machinesFor: (op: Op) => readonly string[];
}

/** Places every movable op, one at a time, in the first slot that fits. */
export function replan(ops: readonly Op[], options: ReplanOptions): readonly Op[] {
  const { now, downs, fixedIds, compare, earliest, machinesFor } = options;
  const isFixed = (op: Op) => op.start < now || Boolean(fixedIds?.has(op.id));
  const placed = ops.filter(isFixed);
  for (const op of ops.filter((item) => !isFixed(item)).sort(compare)) {
    const from = Math.max(
      Math.ceil(now),
      earliest(op),
      ...placed.filter((o) => o.orderId === op.orderId && o.seq < op.seq).map(endOf)
    );
    let best: Op | null = null;
    for (const machineId of machinesFor(op)) {
      const start = earliestStart(busySpans(placed, downs, machineId), from, op.duration);
      const better =
        best === null || start < best.start || (start === best.start && machineId === op.machineId);
      if (better) best = { ...op, machineId, start };
    }
    placed.push(best ?? op);
  }
  return placed;
}

const byStart = (a: Op, b: Op) => a.start - b.start || a.seq - b.seq;

/** Keeps one op where the user put it and pushes the rest back as far as needed. */
export function shiftOthers(
  ops: readonly Op[],
  fixedId: string,
  downs: readonly Downtime[],
  now: number
) {
  return replan(ops, {
    now,
    downs,
    fixedIds: new Set([fixedId]),
    compare: byStart,
    earliest: (op) => op.start,
    machinesFor: (op) => [op.machineId]
  });
}

/** Adds all steps of an order, each in the first free slot at or after `from`. */
export function scheduleOrder(
  ops: readonly Op[],
  order: Order,
  from: number,
  machines: readonly Machine[],
  downs: readonly Downtime[],
  firstMachineId?: string
): readonly Op[] {
  const placed = [...ops];
  let ready = from;
  STAGES.forEach((stage, seq) => {
    const duration = order.minutes[stage];
    const candidates = machines.filter((m) => m.stage === stage);
    const wanted = seq === 0 ? candidates.filter((m) => m.id === firstMachineId) : [];
    let best: Op | null = null;
    for (const machine of wanted.length > 0 ? wanted : candidates) {
      const start = earliestStart(busySpans(placed, downs, machine.id), ready, duration);
      if (best === null || start < best.start) {
        best = { id: `${order.id}-${seq}`, orderId: order.id, stage, seq, machineId: machine.id, start, duration };
      }
    }
    if (!best) return;
    placed.push(best);
    ready = endOf(best);
  });
  return placed;
}

export function finishOf(ops: readonly Op[], orderId: string) {
  return Math.max(...ops.filter((op) => op.orderId === orderId).map(endOf));
}

export function measure(ops: readonly Op[], orders: readonly Order[]): Metrics {
  const planned = orders.filter((order) => ops.some((op) => op.orderId === order.id));
  const late = planned.filter((order) => finishOf(ops, order.id) > order.due).map((o) => o.id);
  const rate =
    planned.length === 0 ? 100 : Math.round(((planned.length - late.length) / planned.length) * 100);
  return { rate, late };
}

export function changedOps(before: readonly Op[], after: readonly Op[]) {
  const old = new Map(before.map((op) => [op.id, op]));
  return after.filter((op) => {
    const prev = old.get(op.id);
    return (
      !prev ||
      prev.start !== op.start ||
      prev.machineId !== op.machineId ||
      prev.duration !== op.duration
    );
  });
}

/** Pieces finished by `time`; the last step decides when a piece counts. */
export function outputAt(ops: readonly Op[], orders: readonly Order[], time: number) {
  let total = 0;
  for (const order of orders) {
    const last = ops.filter((op) => op.orderId === order.id && op.stage === "assemble");
    const minutes = last.reduce((sum, op) => sum + op.duration, 0);
    if (minutes === 0) continue;
    const done = last.reduce(
      (sum, op) => sum + Math.max(0, Math.min(op.duration, time - op.start)),
      0
    );
    total += (order.qty * done) / minutes;
  }
  return Math.floor(total);
}

/** Cuts the running op at the failure, so its remaining work can be moved. */
export function splitAtFailure(ops: readonly Op[], machineId: string, at: number): readonly Op[] {
  const running = ops.find((op) => op.machineId === machineId && op.start < at && endOf(op) > at);
  if (!running) return ops;
  const rest: Op = {
    ...running,
    id: `${running.id}r`,
    seq: running.seq + 0.1,
    start: at,
    duration: endOf(running) - at
  };
  return ops.flatMap((op) => (op.id === running.id ? [{ ...op, duration: at - op.start }, rest] : [op]));
}

/**
 * Rebuilds the whole plan step by step: of all orders' next steps, place the one
 * that can start soonest. When two tie, the order due first wins.
 */
export function rebuild(
  ops: readonly Op[],
  orders: readonly Order[],
  machines: readonly Machine[],
  downs: readonly Downtime[],
  now: number
): readonly Op[] {
  const dueById = new Map(orders.map((order) => [order.id, order.due]));
  const placed = ops.filter((op) => op.start < now);
  const queues = [...new Set(ops.map((op) => op.orderId))]
    .map((id) => chainOf(ops, id).filter((op) => op.start >= now))
    .filter((queue) => queue.length > 0);
  while (queues.length > 0) {
    let best: { op: Op; due: number; queue: Op[] } | null = null;
    for (const queue of queues) {
      const [op] = queue;
      const due = dueById.get(op.orderId) ?? HORIZON;
      const ready = Math.max(
        Math.ceil(now),
        ...placed.filter((o) => o.orderId === op.orderId).map(endOf)
      );
      for (const machine of machines.filter((m) => m.stage === op.stage)) {
        const start = earliestStart(busySpans(placed, downs, machine.id), ready, op.duration);
        const sooner =
          best === null || start < best.op.start || (start === best.op.start && due < best.due);
        if (sooner) best = { op: { ...op, machineId: machine.id, start }, due, queue };
      }
    }
    if (!best) break;
    placed.push(best.op);
    best.queue.shift();
    if (best.queue.length === 0) queues.splice(queues.indexOf(best.queue), 1);
  }
  return placed;
}

export interface RecoveryPlan {
  id: "wait" | "transfer" | "rebuild";
  name: string;
  text: string;
  ops: readonly Op[];
  metrics: Metrics;
  moved: number;
  /** False when the work no longer fits in the day */
  valid: boolean;
}

export function recoveryPlans(
  ops: readonly Op[],
  orders: readonly Order[],
  machines: readonly Machine[],
  downs: readonly Downtime[],
  now: number
): readonly RecoveryPlan[] {
  const sameStage = (op: Op) => machines.filter((m) => m.stage === op.stage).map((m) => m.id);
  const isDown = (id: string) => downs.some((d) => d.machineId === id && d.until > now);
  const plan = (id: RecoveryPlan["id"], name: string, text: string, next: readonly Op[]) => ({
    id,
    name,
    text,
    ops: next,
    metrics: measure(next, orders),
    moved: changedOps(ops, next).length,
    valid: findConflicts(next, downs, now).size === 0
  });
  return [
    plan("wait", "等待修复", "设备不变，受影响的工序往后顺延。",
      replan(ops, { now, downs, compare: byStart, earliest: (op) => op.start, machinesFor: (op) => [op.machineId] })),
    plan("transfer", "转到同类设备", "只把停机设备上的工序换到另一台。",
      replan(ops, {
        now,
        downs,
        compare: byStart,
        earliest: (op) => op.start,
        machinesFor: (op) => (isDown(op.machineId) ? sameStage(op) : [op.machineId])
      })),
    plan("rebuild", "全部重排", "没开工的工序重新安排，哪道能先开工就先做。",
      rebuild(ops, orders, machines, downs, now))
  ];
}

export function bestPlan(plans: readonly RecoveryPlan[]) {
  return plans
    .filter((plan) => plan.valid)
    .sort((a, b) => b.metrics.rate - a.metrics.rate || a.moved - b.moved)
    .at(0);
}
