import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { KouSegmented } from "@kou-ui/react";
import { version } from "../../../packages/react/package.json";

export type Framework = "react" | "vue";
export const PACKAGE_VERSION: string = version;

const KEY = "kou_ui_docs_framework";

/** The reader's framework, remembered across pages and visits */
export function useFramework(): readonly [Framework, (next: Framework) => void] {
  const [framework, setFramework] = useState<Framework>(() => (window.localStorage.getItem(KEY) === "vue" ? "vue" : "react"));
  const choose = (next: Framework) => {
    window.localStorage.setItem(KEY, next);
    setFramework(next);
  };
  return [framework, choose];
}

export function FrameworkSwitch({ value, onChange }: { value: Framework; onChange: (next: Framework) => void }) {
  return (
    <KouSegmented
      value={value}
      onChange={onChange}
      options={[
        { value: "react", label: "React" },
        { value: "vue", label: "Vue" }
      ]}
    />
  );
}

/** Install command for either framework, with copy and a link to npm */
export function InstallCommand() {
  const [framework, setFramework] = useFramework();
  const [copied, setCopied] = useState(false);
  const command = `npm install @kou-ui/${framework}`;
  const copy = () => {
    void navigator.clipboard?.writeText(command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };
  return (
    <div className="flex flex-wrap items-center justify-between sm:justify-start gap-x-3 gap-y-2 text-[13px]">
      <FrameworkSwitch value={framework} onChange={setFramework} />
      <span className="order-last sm:order-none w-full sm:w-auto pl-3.5 pr-0.5 py-0.5 sm:p-0 flex items-center justify-between gap-3 max-sm:bg-[var(--vp-well)] max-sm:rounded-[var(--ctrl-radius)]">
        <code className="font-mono">{command}</code>
        <button type="button" aria-label="复制安装命令" onClick={copy} className="kou-btn-ghost kou-touch w-8 h-8 inline-flex items-center justify-center cursor-pointer">
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </span>
      <a
        href={`https://www.npmjs.com/package/@kou-ui/${framework}`}
        target="_blank"
        rel="noreferrer"
        className="kou-hit font-mono hover:underline"
        style={{ color: "var(--ink-2)" }}
      >
        npm {PACKAGE_VERSION}
      </a>
    </div>
  );
}
