import { resolve } from "node:path";
import type { Plugin } from "vite";
import { transform } from "./transform.ts";

const ROOT = resolve(import.meta.dirname, "../src");

/** Runs before React's JSX step on .ts and .tsx, and after Vue has compiled .vue files. */
export function i18n(): Plugin[] {
  const run = (code: string, file: string, name: string) => {
    const result = file.startsWith(ROOT) && !file.startsWith(`${ROOT}/i18n/`) ? transform(code, name) : null;
    return result ? { code: result.code, map: null } : null;
  };
  return [
    {
      name: "kou-i18n",
      enforce: "pre",
      resolveId: (id) => (id === "virtual:kou-i18n" ? `${ROOT}/i18n/runtime.ts` : null),
      transform: (code, id) => (/\.tsx?$/.test(id) ? run(code, id, id) : null)
    },
    {
      name: "kou-i18n-vue",
      enforce: "post",
      transform: (code, id) => (id.endsWith(".vue") ? run(code, id, `${id}.ts`) : null)
    }
  ];
}
