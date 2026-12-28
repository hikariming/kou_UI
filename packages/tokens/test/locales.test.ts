import assert from "node:assert/strict";
import { test } from "node:test";
import { createTranslator, zhCN } from "../dist/index.js";
import * as locales from "../dist/locales/index.js";

const all = Object.values(locales);
const holes = (text: string) => [...text.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join(" ");

test("there are 20 languages, each complete", () => {
  assert.equal(all.length, 20);
  for (const locale of all) {
    assert.deepEqual(Object.keys(locale.messages), Object.keys(zhCN.messages), locale.code);
    for (const [key, text] of Object.entries(zhCN.messages)) {
      assert.equal(holes(locale.messages[key as keyof typeof zhCN.messages]), holes(text), `${locale.code} ${key}`);
    }
    assert.equal(Intl.getCanonicalLocales(locale.code)[0], locale.code);
  }
});

test("dates and placeholders follow the language", () => {
  const { t, formatMonth, weekdays, months } = createTranslator(locales.en);
  assert.equal(formatMonth(2026, 11), "December 2026");
  assert.deepEqual(weekdays, ["M", "T", "W", "T", "F", "S", "S"]);
  assert.equal(months.length, 12);
  assert.match(t("pageRange", { first: 1, last: 10, total: 96 }), /1.+10.+96/);
});
