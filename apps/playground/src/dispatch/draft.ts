import {
  STAGE_NAMES,
  conflictsOf,
  findConflicts,
  nearestSlot,
  shiftOthers,
  type Conflict,
  type Downtime,
  type Op
} from "./engine.ts";

/** A change the user is trying out. Nothing is saved until it is confirmed. */
export interface Draft {
  title: string;
  ops: readonly Op[];
  orderId?: string;
  focusId?: string;
  conflicts: readonly Conflict[];
  /** Nearest free start for the dropped op */
  slot: number | null;
  /** The same change with the other ops pushed back */
  shifted: readonly Op[] | null;
}

export function draftForOp(
  base: readonly Op[],
  next: Op,
  downs: readonly Downtime[],
  now: number
): Draft {
  const ops = base.map((op) => (op.id === next.id ? next : op));
  const conflicts = conflictsOf(next, ops, downs);
  let shifted: readonly Op[] | null = null;
  if (conflicts.length > 0) {
    const result = shiftOthers(ops, next.id, downs, now);
    if (findConflicts(result, downs, now).size === 0) shifted = result;
  }
  return {
    title: `${next.orderId} ${STAGE_NAMES[next.stage]}`,
    ops,
    orderId: next.orderId,
    focusId: next.id,
    conflicts,
    slot: conflicts.length > 0 ? nearestSlot(next, ops, downs, now) : null,
    shifted
  };
}

export function describeConflict(conflict: Conflict, ops: readonly Op[]) {
  const other = ops.find((op) => op.id === conflict.otherId);
  switch (conflict.kind) {
    case "overlap":
      return `和 ${other?.orderId ?? "其他工单"} 重叠`;
    case "down":
      return "设备停机中";
    case "upstream":
      return `${other ? STAGE_NAMES[other.stage] : "上一步"}还没结束`;
    case "downstream":
      return `会耽误${other ? STAGE_NAMES[other.stage] : "下一步"}`;
    case "horizon":
      return "超出今天的时间";
  }
}
