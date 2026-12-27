import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BASE, BEST_REMEDY, HORIZON_DAYS, REMEDIES, TASKS, TODAY, chainOf, dateOf, schedule, teamLoad } from "../src/stage/project.ts";

describe("project scene", () => {
  it("lists tasks after everything they depend on", () => {
    const seen = new Set<string>();
    for (const task of TASKS) {
      for (const dep of task.after) assert.ok(seen.has(dep), `${task.id} comes before ${dep}`);
      seen.add(task.id);
    }
  });

  it("tells the story: three weeks late, one week late, back on time", () => {
    const delays = REMEDIES.map((remedy) => schedule(remedy.change).launch - BASE.launch);
    assert.deepEqual(delays, [21, 7, 0]);
    assert.equal(BEST_REMEDY.id, "parallel");
    assert.equal(dateOf(BASE.launch), "07-26");
  });

  it("only changes work that has not started yet", () => {
    for (const remedy of REMEDIES) {
      const plan = schedule(remedy.change);
      for (const task of TASKS) {
        if (BASE.slots[task.id].start < TODAY) assert.deepEqual(plan.slots[task.id].start, BASE.slots[task.id].start);
      }
    }
  });

  it("reports slack that is really free, and not a day more", () => {
    for (const task of TASKS) {
      const { slack } = BASE.slots[task.id];
      assert.equal(schedule({ wait: { [task.id]: slack } }).launch, BASE.launch, task.id);
      assert.equal(schedule({ wait: { [task.id]: slack + 7 } }).launch, BASE.launch + 7, task.id);
    }
  });

  it("keeps tasks on one line apart and inside the chart, however far one is dragged", () => {
    for (const remedy of REMEDIES) {
      for (const moved of TASKS) {
        const plan = schedule({ ...remedy.change, wait: { [moved.id]: 14 } });
        assert.ok(plan.launch <= HORIZON_DAYS, `${remedy.id} ${moved.id} ${plan.launch}`);
        for (const a of TASKS) {
          for (const b of TASKS) {
            if (a.id >= b.id || a.team !== b.team || a.line !== b.line) continue;
            const [x, y] = [plan.slots[a.id], plan.slots[b.id]];
            if (remedy.id !== "parallel") assert.ok(x.end <= y.start || y.end <= x.start, `${a.id} and ${b.id} overlap`);
          }
        }
      }
    }
  });

  it("finds the whole chain and keeps team load between 0 and 5", () => {
    assert.ok(chainOf("C2").has("A1") && chainOf("C2").has("F4") && !chainOf("C2").has("C3"));
    for (const row of teamLoad(BASE)) for (const level of row) assert.ok(level >= 0 && level <= 5);
  });
});
