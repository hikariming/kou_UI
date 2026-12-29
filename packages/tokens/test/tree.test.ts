import assert from "node:assert/strict";
import { test } from "node:test";
import { checkState, filterTree, fitNumber, readNumber, stepNumber, toggleChecked, treePath, treeRows, type KouTreeNode } from "../dist/index.js";

const plant: KouTreeNode = {
  id: "plant",
  label: "Plant",
  children: [
    { id: "a", label: "Line A", children: [{ id: "a1", label: "Robot" }, { id: "a2", label: "Press" }] },
    { id: "b", label: "Line B", disabled: true, children: [{ id: "b1", label: "Oven" }] }
  ]
};

test("rows follow the open nodes and inherit disabled", () => {
  assert.deepEqual(treeRows([plant], new Set()).map((row) => row.node.id), ["plant"]);
  const rows = treeRows([plant], new Set(["plant", "b"]));
  assert.deepEqual(rows.map((row) => [row.node.id, row.level, row.disabled]), [["plant", 1, false], ["a", 2, false], ["b", 2, true], ["b1", 3, true]]);
});

test("checking a branch leaves disabled parts alone", () => {
  const checked = toggleChecked(plant, []);
  assert.deepEqual(checked, ["a1", "a2"]);
  assert.equal(checkState(plant, new Set(checked)), "some");
  assert.deepEqual(toggleChecked(plant, ["a1", "b1"]), ["a1", "b1", "a2"]);
  assert.deepEqual(toggleChecked(plant, ["a1", "b1", "a2"]), ["b1"]);
});

test("search keeps the way to a match", () => {
  const found = filterTree([plant], "press");
  assert.deepEqual(treePath(found, "a2").map((node) => node.id), ["plant", "a", "a2"]);
  assert.deepEqual(treePath(found, "a1"), []);
});

test("typed numbers are read as written", () => {
  assert.equal(readNumber(" "), null);
  assert.equal(readNumber("12a"), undefined);
  assert.equal(readNumber("１２．５"), 12.5);
  assert.equal(readNumber("1,500"), 1500);
  assert.equal(readNumber("1,5"), 1.5);
  assert.equal(readNumber("-0.25"), -0.25);
});

test("steps stay exact and inside the limits", () => {
  assert.equal(stepNumber(0.1, 0.2, {}), 0.3);
  assert.equal(stepNumber(99, 5, { max: 100 }), 100);
  assert.equal(stepNumber(null, 1, { min: 5 }), 5);
  assert.equal(fitNumber(1.239, { precision: 2 }), 1.24);
});
