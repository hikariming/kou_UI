import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { LANGUAGES } from "../src/i18n/languages.ts";
import { catalog } from "./catalog.ts";

/**
 * pnpm i18n:missing          lists texts without a translation
 * pnpm i18n:missing --prune  also removes translations whose Chinese text is gone
 */
const texts = catalog();
const prune = process.argv.includes("--prune");
for (const { code } of LANGUAGES) {
  if (code === "zh-CN") continue;
  const file = resolve(import.meta.dirname, `../src/i18n/messages/${code}.json`);
  const messages = JSON.parse(readFileSync(file, "utf8")) as Record<string, string>;
  const missing = [...texts.keys()].filter((text) => !messages[text]);
  const unused = Object.keys(messages).filter((text) => !texts.has(text));
  console.log(`${code}: ${missing.length} missing, ${unused.length} unused`);
  for (const text of missing) console.log(`  ${JSON.stringify(text)}  ${texts.get(text)?.files[0]}`);
  if (prune && unused.length > 0) {
    writeFileSync(file, `${JSON.stringify(Object.fromEntries(Object.entries(messages).filter(([text]) => texts.has(text))), null, 1)}\n`);
  }
}
