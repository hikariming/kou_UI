import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { CJK, codeMessages, transform, type Message } from "./transform.ts";

const HERE = resolve(import.meta.dirname, "..");
const { parse, compileScript } = createRequire(import.meta.url)("vue/compiler-sfc") as typeof import("vue/compiler-sfc");

export interface Entry extends Message {
  files: string[];
}

/** Every text the site needs, collected with the same code that wraps it at build time. */
export function catalog(): Map<string, Entry> {
  const found = new Map<string, Entry>();
  const add = (file: string, list: readonly Message[]) => {
    for (const message of list) {
      const entry = found.get(message.text) ?? { ...message, files: [] };
      if (!entry.files.includes(file)) entry.files.push(file);
      found.set(message.text, entry);
    }
  };
  const plain = (texts: readonly string[]) => texts.map((text) => ({ text, args: [] }));
  const list = [...globSync("*.html", { cwd: HERE }), ...globSync("{admin,dispatch,gallery}/index.html", { cwd: HERE }), ...globSync("src/**/*.{ts,tsx,vue}", { cwd: HERE })];
  for (const file of list.sort()) {
    if (file.startsWith("src/i18n/")) continue;
    const source = readFileSync(resolve(HERE, file), "utf8");
    if (file.endsWith(".html")) {
      add(file, plain([/<title>(.*?)<\/title>/.exec(source)?.[1] ?? "", /name="description" content="(.*?)"/.exec(source)?.[1] ?? ""].filter((text) => CJK.test(text))));
    } else if (file.endsWith(".vue")) {
      const { descriptor } = parse(source, { filename: file });
      const script = compileScript(descriptor, { id: file, inlineTemplate: true, templateOptions: { compilerOptions: { hoistStatic: false } } });
      add(file, transform(script.content, `${file}.ts`)?.messages ?? []);
      add(file, plain(codeMessages(source)));
    } else {
      add(file, transform(source, resolve(HERE, file))?.messages ?? []);
    }
  }
  return found;
}

