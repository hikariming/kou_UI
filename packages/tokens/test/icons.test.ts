import assert from "node:assert/strict";
import { test } from "node:test";
import * as icons from "../dist/icons/index.js";

const all = icons.KOU_ICON_SETS.flatMap((set) => set.icons);

test("icons have unique ids that match their export", () => {
  assert.equal(new Set(all.map((icon) => icon.id)).size, all.length);
  for (const icon of all) assert.equal((icons as Record<string, unknown>)[icon.id], icon, icon.id);
});

test("icons are plain path data, and the SVG text carries the options", () => {
  for (const icon of all) {
    for (const path of [icon.line, icon.seal]) assert.match(path, /^M[\d\s.a-zA-Z-]+$/, icon.id);
  }
  const svg = icons.kouIconSvg(icons.valve, { size: 32, seal: "#b04c06" });
  assert.match(svg, /width="32"/);
  assert.match(svg, /fill="#b04c06"/);
});
