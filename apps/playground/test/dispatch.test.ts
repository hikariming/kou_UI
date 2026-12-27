import assert from "node:assert/strict";
import { test } from "node:test";
import { MACHINES, ORDERS, START_TIME } from "../src/dispatch/data.ts";
import {
  bestPlan,
  conflictsOf,
  findConflicts,
  measure,
  nearestSlot,
  outputAt,
  recoveryPlans,
  scheduleOrder,
  shiftOthers
} from "../src/dispatch/engine.ts";
import {
  canUndo,
  createDispatchState,
  dispatchReducer,
  machineToFail,
  snapshotAt
} from "../src/dispatch/state.ts";

const start = createDispatchState();
const future = start.ops.filter((op) => op.start > START_TIME);

test("the opening plan has no conflicts and one late order", () => {
  assert.equal(findConflicts(start.ops, [], 0).size, 0);
  assert.equal(measure(start.ops, ORDERS).rate, 94);
  assert.ok(machineToFail(start)?.startsWith("A-"));
});

test("every op dropped on another one can be fixed by a slot or by shifting", () => {
  let shifted = 0;
  for (const op of future) {
    const target = future.find((o) => o.stage === op.stage && o.orderId !== op.orderId);
    if (!target) continue;
    const moved = { ...op, machineId: target.machineId, start: target.start };
    const ops = start.ops.map((o) => (o.id === op.id ? moved : o));
    assert.ok(conflictsOf(moved, ops, []).length > 0);
    const slot = nearestSlot(moved, ops, [], START_TIME);
    if (slot !== null) assert.deepEqual(conflictsOf({ ...moved, start: slot }, ops, []), []);
    const others = shiftOthers(ops, op.id, [], START_TIME);
    assert.equal(others.length, ops.length);
    assert.deepEqual(others.find((o) => o.id === op.id), moved);
    if (findConflicts(others, [], START_TIME).size === 0) shifted += 1;
  }
  assert.ok(shifted > 0);
});

test("scheduling a waiting order adds four steps without conflicts", () => {
  const order = ORDERS.at(-1);
  assert.ok(order);
  const ops = scheduleOrder(start.ops, order, START_TIME, MACHINES, []);
  assert.equal(ops.length, start.ops.length + 4);
  assert.equal(findConflicts(ops, [], START_TIME).size, 0);
});

test("a failure keeps total work and all three plans are valid", () => {
  const machineId = machineToFail(start);
  assert.ok(machineId);
  const failed = dispatchReducer(start, { type: "fail", machineId });
  const work = (ops: typeof start.ops) => ops.reduce((sum, op) => sum + op.duration, 0);
  assert.equal(work(failed.ops), work(start.ops));
  assert.ok(findConflicts(failed.ops, failed.downs, failed.now).size > 0);
  assert.equal(dispatchReducer(failed, { type: "tick", minutes: 5 }), failed, "time waits for a decision");

  const plans = recoveryPlans(failed.ops, ORDERS, MACHINES, failed.downs, failed.now);
  for (const plan of plans) {
    assert.equal(findConflicts(plan.ops, failed.downs, failed.now).size, 0, plan.id);
    assert.equal(work(plan.ops), work(start.ops), plan.id);
  }
  assert.ok(new Set(plans.map((plan) => plan.metrics.rate)).size > 1, "plans should differ");
  assert.ok((bestPlan(plans)?.metrics.rate ?? 0) >= plans[0].metrics.rate);
});

test("undo restores the plan until the moved work starts, and replay keeps the old plan", () => {
  const op = future.toSorted((a, b) => b.start - a.start)[0];
  const ops = start.ops.map((o) => (o.id === op.id ? { ...o, start: o.start + 10 } : o));
  const changed = dispatchReducer(start, { type: "commit", ops, text: "test" });
  assert.deepEqual(dispatchReducer(changed, { type: "undo" }).ops, start.ops);
  assert.equal(snapshotAt(changed, START_TIME - 1).ops, start.ops);
  assert.equal(snapshotAt(changed, START_TIME).ops, ops);
  const later = dispatchReducer(changed, { type: "tick", minutes: op.start + 20 - START_TIME });
  assert.equal(canUndo(later), false);
});

test("output only grows and ends at the planned quantity", () => {
  const planned = ORDERS.slice(0, 16).reduce((sum, order) => sum + order.qty, 0);
  let last = 0;
  for (let t = 0; t <= 1080; t += 30) {
    const value = outputAt(start.ops, ORDERS, t);
    assert.ok(value >= last);
    last = value;
  }
  assert.equal(last, planned);
});

test("plans still fit after the waiting orders are added", () => {
  let ops = start.ops;
  for (const order of ORDERS.slice(16)) ops = scheduleOrder(ops, order, START_TIME, MACHINES, []);
  const busy = dispatchReducer(start, { type: "commit", ops, text: "test" });
  const failed = dispatchReducer(busy, { type: "fail", machineId: machineToFail(busy) ?? "" });
  const plans = recoveryPlans(failed.ops, ORDERS, MACHINES, failed.downs, failed.now);
  const best = bestPlan(plans);
  assert.ok(best);
  assert.equal(best.ops.length, failed.ops.length);
  assert.ok(plans.find((plan) => plan.id === "rebuild")?.valid);
});
