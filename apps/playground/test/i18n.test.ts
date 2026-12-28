import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { catalog } from "../i18n/catalog.ts";
import { transform } from "../i18n/transform.ts";
import { LANGUAGES } from "../src/i18n/languages.ts";

const holes = (text: string) => [...text.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort().join(" ");

test("Chinese text is wrapped wherever it appears", () => {
  const cases: [string, string][] = [
    ['const a = <p title="首页">共 {n} 条</p>;', '<p title={__t("首页")}>{__tn("共 {0} 条", n)}</p>'],
    ["const a = `第 ${i + 1} 页`;", '__t("第 {0} 页", i + 1)'],
    ["const a = { 通用: 1 };", '{ [__t("通用")]: 1 }'],
    ['const a = "共 " + show(n) + " 条";', '__t("共 {0} 条", show(n))'],
    ['const a = <b><Icon /> 保存</b>;', '<b><Icon />{(" " + __t("保存") + "")}</b>'],
    ['type A = "通用"; const a = "通用";', 'type A = "通用"; const a = __t("通用");']
  ];
  for (const [source, expected] of cases) assert.ok(transform(source, "a.tsx")?.code.includes(expected), transform(source, "a.tsx")?.code);
});

test("every language has every text, with the same placeholders", () => {
  const texts = [...catalog().keys()];
  for (const { code } of LANGUAGES) {
    if (code === "zh-CN") continue;
    const messages = JSON.parse(readFileSync(resolve(import.meta.dirname, `../src/i18n/messages/${code}.json`), "utf8")) as Record<string, string>;
    assert.deepEqual(texts.filter((text) => !messages[text]), [], `${code}: run pnpm i18n:missing`);
    for (const text of texts) assert.equal(holes(messages[text]), holes(text), `${code}: ${text}`);
  }
});
