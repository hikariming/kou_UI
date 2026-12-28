import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { KouButton, KouSegmented } from "@kou-ui/react";

export interface DocTocAnchor {
  id: string;
  label: string;
}

export interface DocPageLayoutProps {
  tocAnchors: readonly DocTocAnchor[];
  children: ReactNode;
}

/** One reading column with on-page anchors beside it. */
export function DocPageLayout({ tocAnchors, children }: DocPageLayoutProps) {
  return (
    <div className="px-4 sm:px-8 pt-8 pb-20 flex gap-12">
      <div className="flex-1 min-w-0 max-w-[920px]">{children}</div>
      {tocAnchors.length > 0 ? (
        <nav aria-label="本页内容" className="hidden xl:block w-36 shrink-0 ml-auto sticky top-[88px] self-start text-xs">
          {tocAnchors.map((anchor) => (
            <button
              key={anchor.id}
              type="button"
              onClick={() => document.getElementById(anchor.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="toc-link"
            >
              {anchor.label}
            </button>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

export interface DemoCode {
  label: string;
  code: string | undefined;
}

export interface DemoCardProps {
  id: string;
  title: string;
  description: string;
  /** Versions of the code; the first one is shown first. Empty ones are left out. */
  codes: readonly DemoCode[];
  children: ReactNode;
}

/** Live demo with its source code one click away. */
export function DemoCard({
  id,
  title,
  description,
  codes,
  children
}: DemoCardProps) {
  const [open, setOpen] = useState(false);
  const [codeTab, setCodeTab] = useState(codes[0].label);
  const [copied, setCopied] = useState(false);

  const available = codes.filter((item) => item.code);
  const activeCode = (available.find((item) => item.label === codeTab) ?? available[0])?.code ?? "";

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div id={id} className="scroll-mt-20 space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0 wrap-anywhere text-sm">
          <h3 className="font-semibold">{title}</h3>
          <p style={{ color: "var(--ink-2)" }}>{description}</p>
        </div>
        <KouButton
          variant="ghost"
          size="sm"
          className="shrink-0"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "收起代码" : "查看代码"}
        </KouButton>
      </div>

      <div
        className="p-6 sm:p-8 overflow-x-auto"
        style={{
          border: "1px solid var(--rule-strong)",
          borderRadius: "var(--panel-radius)"
        }}
      >
        {children}
      </div>

      {open ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <KouSegmented
              value={codeTab}
              onChange={setCodeTab}
              options={available.map((item) => ({ value: item.label, label: item.label }))}
            />
            <KouButton
              variant="ghost"
              size="sm"
              icon={copied ? <Check size={12} /> : <Copy size={12} />}
              onClick={handleCopy}
            >
              {copied ? "已复制" : "复制"}
            </KouButton>
          </div>
          <pre className="kou-code p-5 font-mono text-xs overflow-x-auto leading-6 m-0">
            {activeCode}
          </pre>
        </div>
      ) : null}
    </div>
  );
}
