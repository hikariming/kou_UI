import { useState, type ReactNode } from "react";
import { Check, Code2, Copy } from "lucide-react";
import { KouButton } from "@kou-ui/react";

export interface DocSidebarGroup {
  groupTitle: string;
  items: readonly {
    id: string;
    label: string;
    enLabel?: string;
    badge?: string;
  }[];
}

export interface DocTocAnchor {
  id: string;
  label: string;
}

export interface DocThreeColumnLayoutProps {
  sidebarHeader?: ReactNode;
  groups: readonly DocSidebarGroup[];
  activeItemId: string;
  onSelectItem: (id: string) => void;
  tocAnchors: readonly DocTocAnchor[];
  children: ReactNode;
}

/**
 * Ant Design / Arco Design grade 3-column documentation layout,
 * styled strictly with kou_UI's hairline rules and zero nested card clutter.
 */
export function DocThreeColumnLayout({
  sidebarHeader,
  groups,
  activeItemId,
  onSelectItem,
  tocAnchors,
  children
}: DocThreeColumnLayoutProps) {
  const scrollToAnchor = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      className="min-h-[calc(100vh-56px)]"
      style={{ backgroundColor: "var(--vp-bg)", color: "var(--ink-1)" }}
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Left Navigation Tree */}
        <aside
          className="lg:col-span-3 xl:col-span-2 px-4 sm:px-6 py-6 lg:sticky lg:top-14 lg:h-[calc(100vh-56px)] lg:overflow-y-auto space-y-5"
          style={{ borderRight: "1px solid var(--rule)" }}
        >
          {sidebarHeader}
          {groups.map((grp) => (
            <div key={grp.groupTitle} className="space-y-1">
              <div
                className="px-2.5 pb-1 text-xs font-semibold"
                style={{ color: "var(--ink-3)" }}
              >
                {grp.groupTitle}
              </div>
              <div className="space-y-0.5">
                {grp.items.map((item) => {
                  const active = item.id === activeItemId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectItem(item.id)}
                      className="relative w-full px-2.5 py-1.5 text-xs flex items-center justify-between gap-2 cursor-pointer text-left transition-colors"
                      style={{
                        borderRadius: "var(--ctrl-radius)",
                        backgroundColor: active ? "var(--vp-well)" : "transparent",
                        color: active ? "var(--ink-1)" : "var(--ink-2)",
                        fontWeight: active ? 600 : 400
                      }}
                    >
                      {active ? (
                        <span
                          className="absolute left-0 top-1.5 bottom-1.5 w-[2px]"
                          style={{
                            backgroundColor: "var(--accent)",
                            borderRadius: "2px"
                          }}
                        />
                      ) : null}
                      <span className="truncate">
                        {item.label}{" "}
                        {item.enLabel ? (
                          <span
                            className="font-mono font-normal"
                            style={{ color: "var(--ink-3)" }}
                          >
                            {item.enLabel}
                          </span>
                        ) : null}
                      </span>
                      {item.badge ? (
                        <span
                          className="font-mono text-xs shrink-0"
                          style={{ color: "var(--ink-3)" }}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </aside>

        {/* Center Spec & Interactive Demos */}
        <main className="lg:col-span-9 xl:col-span-8 px-6 sm:px-10 lg:px-12 py-8 min-w-0">
          {children}
        </main>

        {/* Right Sticky TOC Anchor Rail */}
        <aside className="hidden xl:block xl:col-span-2 px-4 py-8 sticky top-14 h-[calc(100vh-56px)] overflow-y-auto">
          {tocAnchors.length > 0 ? (
            <div
              className="pl-3.5 space-y-2 text-xs"
              style={{ borderLeft: "1px solid var(--rule)" }}
            >
              <div className="font-semibold" style={{ color: "var(--ink-1)" }}>
                本页目录
              </div>
              <div className="space-y-1.5">
                {tocAnchors.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => scrollToAnchor(a.id)}
                    className="block w-full text-left truncate cursor-pointer hover:underline underline-offset-4"
                    style={{ color: "var(--ink-2)" }}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

export interface DemoCardProps {
  id: string;
  title: string;
  description: string;
  tsxCode: string;
  cssCode?: string;
  forceExpanded?: boolean;
  children: ReactNode;
}

/**
 * Interactive Component Specimen Card (inspired by Antd / Arco CodeBox)
 * Live demo stage on top + rationale strip + expandable TSX / Vue-CSS code below.
 */
export function DemoCard({
  id,
  title,
  description,
  tsxCode,
  cssCode,
  forceExpanded = false,
  children
}: DemoCardProps) {
  const [localOpen, setLocalOpen] = useState(false);
  const [codeTab, setCodeTab] = useState<"tsx" | "css">("tsx");
  const [copied, setCopied] = useState(false);

  const isExpanded = forceExpanded || localOpen;
  const activeCode = codeTab === "css" && cssCode ? cssCode : tsxCode;

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div
      id={id}
      className="scroll-mt-20 overflow-hidden"
      style={{
        border: "1px solid var(--rule-strong)",
        borderRadius: "var(--panel-radius)",
        backgroundColor: "var(--vp-bg)"
      }}
    >
      {/* Live Interactive Stage */}
      <div className="p-6 sm:p-7 overflow-x-auto">{children}</div>

      {/* Metadata & Action Toolbar */}
      <div
        className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
        style={{
          borderTop: "1px solid var(--rule)",
          backgroundColor: "var(--vp-well)"
        }}
      >
        <div className="space-y-0.5 min-w-0 flex-1">
          <div className="font-semibold">{title}</div>
          <div style={{ color: "var(--ink-2)" }}>{description}</div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {cssCode ? (
            <div
              className="inline-flex overflow-hidden"
              style={{
                border: "1px solid var(--rule-strong)",
                borderRadius: "var(--chip-radius)"
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setCodeTab("tsx");
                  setLocalOpen(true);
                }}
                className="px-2 py-1 font-mono text-xs cursor-pointer"
                style={{
                  backgroundColor: codeTab === "tsx" ? "var(--vp-bg)" : "transparent",
                  color: codeTab === "tsx" ? "var(--ink-1)" : "var(--ink-2)",
                  fontWeight: codeTab === "tsx" ? 600 : 400
                }}
              >
                React
              </button>
              <button
                type="button"
                onClick={() => {
                  setCodeTab("css");
                  setLocalOpen(true);
                }}
                className="px-2 py-1 font-mono text-xs cursor-pointer"
                style={{
                  backgroundColor: codeTab === "css" ? "var(--vp-bg)" : "transparent",
                  color: codeTab === "css" ? "var(--ink-1)" : "var(--ink-2)",
                  fontWeight: codeTab === "css" ? 600 : 400
                }}
              >
                Vue/CSS
              </button>
            </div>
          ) : null}

          <KouButton
            variant="secondary"
            size="sm"
            icon={copied ? <Check size={12} /> : <Copy size={12} />}
            onClick={handleCopy}
          >
            {copied ? "已复制" : "复制"}
          </KouButton>
          <KouButton
            variant="secondary"
            size="sm"
            icon={<Code2 size={12} />}
            onClick={() => setLocalOpen((o) => !o)}
          >
            {isExpanded ? "收起代码" : "查看代码"}
          </KouButton>
        </div>
      </div>

      {/* Expandable Source Code */}
      {isExpanded ? (
        <pre
          className="p-4 sm:p-5 font-mono text-xs overflow-x-auto leading-6 m-0"
          style={{
            backgroundColor: "var(--code-bg)",
            color: "var(--code-fg)",
            borderTop: "1px solid var(--rule)"
          }}
        >
          {activeCode}
        </pre>
      ) : null}
    </div>
  );
}
