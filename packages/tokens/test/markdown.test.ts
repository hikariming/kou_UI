import assert from "node:assert/strict";
import { test } from "node:test";
import { parseMarkdown, safeUrl } from "../dist/markdown.js";

const flat = (text: string, options = {}) => JSON.stringify(parseMarkdown(text, options));

test("addresses that could run code are dropped", () => {
  for (const bad of ["javascript:alert(1)", " JaVaScRiPt:alert(1)", "java\nscript:alert(1)", "&#106;avascript:alert(1)", "vbscript:x", "data:text/html,<b>", "file:///etc"]) {
    assert.equal(safeUrl(bad, "link"), undefined, bad);
    assert.equal(safeUrl(bad, "image"), undefined, bad);
  }
  assert.equal(safeUrl("https://a.b/?x=1&amp;y=2", "link"), "https://a.b/?x=1&y=2");
  assert.equal(safeUrl("/orders#a:b", "link"), "/orders#a:b");
  assert.equal(safeUrl("data:image/png;base64,AA", "image"), "data:image/png;base64,AA");
  assert.equal(safeUrl("data:image/png;base64,AA", "link"), undefined);
});

test("links and HTML from a model stay text", () => {
  assert.ok(!flat("[x](javascript:alert(1))").includes("link"));
  assert.deepEqual(parseMarkdown("a <img src=x onerror=alert(1)> b")[0], { type: "paragraph", children: [{ type: "text", text: "a " }, { type: "text", text: "<img src=x onerror=alert(1)>" }, { type: "text", text: " b" }] });
  assert.equal(parseMarkdown("<script>alert(1)</script>")[0].type, "paragraph");
});

test("SVG becomes a picture once it is complete", () => {
  const svg = '<svg viewBox="0 0 4 4">\n\n<path d="M0 0h4"/>\n</svg>';
  for (const text of [svg, `Here:\n${svg}\n\nDone`, `\`\`\`svg\n${svg}\n\`\`\``]) {
    const found = parseMarkdown(text).find((block) => block.type === "svg");
    assert.ok(found?.type === "svg" && decodeURIComponent(found.src).includes("xmlns="), text);
  }
  assert.equal(parseMarkdown("```svg\n<svg viewBox=")[0].type, "code");
  assert.equal(parseMarkdown("```js\nconst a = `<svg></svg>`;\n```")[0].type, "code");
});

test("code knows whether it is finished", () => {
  const complete = (text: string) => parseMarkdown(text).map((block) => block.type === "code" && block.complete)[0];
  assert.equal(complete("```mermaid\na-->b"), false);
  assert.equal(complete("```mermaid\na-->b\n```"), true);
  assert.equal(complete("```"), false);
});

test("lists, tables and sources", () => {
  const [list] = parseMarkdown("3. a\n4. b");
  assert.ok(list.type === "list" && list.start === 3 && list.items.length === 2);
  const [tasks] = parseMarkdown("- [x] done\n- [ ] open");
  assert.ok(tasks.type === "list");
  assert.deepEqual(tasks.items.map((item) => item.checked), [true, false]);
  assert.ok(!flat("- [x] done").includes("[x]"));
  const [table] = parseMarkdown("|a|b|\n|-|-:|\n|1|2|");
  assert.ok(table.type === "table" && table.align[1] === "right" && table.rows.length === 1);
  assert.ok(flat("Enough [2].", { sources: true }).includes('{"type":"source","index":1}'));
  assert.ok(!flat("Enough [2].").includes("source"));
  assert.ok(flat("a &lt; b &amp; c").includes("a < b & c"));
});
