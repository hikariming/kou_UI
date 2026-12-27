import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Code2, Copy, LayoutGrid } from "lucide-react";
import {
  KouButton,
  KouChip,
  KouDataTable,
  useKouTheme,
  type KouTableColumn
} from "@kou-ui/react";
import {
  DemoCard,
  DocThreeColumnLayout,
  type DocSidebarGroup,
  type DocTocAnchor
} from "../components/DocLayout.js";
import type {
  ComponentCategory,
  ComponentDocSpec,
  ComponentPropRow
} from "../data/component-doc-types.js";
import { CORE_COMPONENT_DOCS } from "../data/component-docs-core.js";
import { ADVANCED_COMPONENT_DOCS } from "../data/component-docs-advanced.js";

export const ALL_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  ...CORE_COMPONENT_DOCS,
  ...ADVANCED_COMPONENT_DOCS
];

const CATEGORIES: readonly ComponentCategory[] = [
  "通用 General",
  "布局与壳层 Layout",
  "录入与导航 Entry & Nav",
  "数据与图表 Data & Viz",
  "高阶工作台 Patterns"
];

const PROP_COLUMNS: readonly KouTableColumn<ComponentPropRow>[] = [
  {
    key: "prop",
    header: "参数名",
    mono: true,
    render: (r) => <span className="font-semibold">{r.prop}</span>
  },
  {
    key: "description",
    header: "说明",
    render: (r) => <span style={{ color: "var(--ink-2)" }}>{r.description}</span>
  },
  {
    key: "type",
    header: "类型",
    mono: true,
    render: (r) => <span>{r.type}</span>
  },
  {
    key: "defaultVal",
    header: "默认值",
    align: "right",
    mono: true,
    render: (r) => <span style={{ color: "var(--ink-3)" }}>{r.defaultVal}</span>
  }
];

interface LiveTokenRow {
  name: string;
  value: string;
}

const LIVE_TOKEN_COLUMNS: readonly KouTableColumn<LiveTokenRow>[] = [
  {
    key: "name",
    header: "消费的 Design Token",
    mono: true,
    render: (r) => <span className="font-semibold">{r.name}</span>
  },
  {
    key: "value",
    header: "当前主题实时计算值",
    align: "right",
    mono: true,
    render: (r) => {
      const isColor = r.value.startsWith("#") || r.value.startsWith("rgba(");
      return (
        <span className="inline-flex items-center justify-end gap-2">
          {isColor ? (
            <span
              className="w-3.5 h-3.5 inline-block"
              style={{
                backgroundColor: r.value,
                borderRadius: "3px",
                border: "1px solid var(--rule-strong)"
              }}
            />
          ) : null}
          <span>{r.value}</span>
        </span>
      );
    }
  }
];

export interface ComponentsDocsPageProps {
  activeComponentId: string;
  onSelectComponent: (id: string) => void;
}

export function ComponentsDocsPage({
  activeComponentId,
  onSelectComponent
}: ComponentsDocsPageProps) {
  const { tokens } = useKouTheme();
  const [expandAllCode, setExpandAllCode] = useState(false);
  const [copiedImport, setCopiedImport] = useState(false);

  const sidebarGroups = useMemo<readonly DocSidebarGroup[]>(() => {
    const overviewGroup: DocSidebarGroup = {
      groupTitle: "总览",
      items: [
        {
          id: "overview",
          label: "组件总览",
          badge: String(ALL_COMPONENT_DOCS.length)
        }
      ]
    };

    const catGroups = CATEGORIES.map((cat) => ({
      groupTitle: cat,
      items: ALL_COMPONENT_DOCS.filter((c) => c.category === cat).map((c) => ({
        id: c.id,
        label: c.name,
        enLabel: c.enName.split(" ")[0]
      }))
    }));

    return [overviewGroup, ...catGroups];
  }, []);

  const currentIdx = ALL_COMPONENT_DOCS.findIndex((c) => c.id === activeComponentId);
  const currentDoc = currentIdx >= 0 ? ALL_COMPONENT_DOCS[currentIdx] : null;
  const prevDoc = currentIdx > 0 ? ALL_COMPONENT_DOCS[currentIdx - 1] : null;
  const nextDoc =
    currentIdx >= 0 && currentIdx < ALL_COMPONENT_DOCS.length - 1
      ? ALL_COMPONENT_DOCS[currentIdx + 1]
      : null;

  const tocAnchors: readonly DocTocAnchor[] = currentDoc
    ? [
        { id: "doc-when", label: "何时使用与克制准则" },
        ...currentDoc.demos.map((d) => ({ id: d.id, label: `演示：${d.title}` })),
        { id: "doc-api", label: "API / Props 参数表" },
        { id: "doc-tokens", label: "关联 Design Tokens" }
      ]
    : CATEGORIES.map((cat, idx) => ({ id: `cat-${idx}`, label: cat }));

  return (
    <DocThreeColumnLayout
      groups={sidebarGroups}
      activeItemId={currentDoc ? currentDoc.id : "overview"}
      onSelectItem={onSelectComponent}
      tocAnchors={tocAnchors}
    >
      {!currentDoc ? (
        /* Component Overview Matrix (like Antd /components/overview-cn) */
        <div className="space-y-10">
          <header className="space-y-3 pb-6" style={{ borderBottom: "1px solid var(--rule)" }}>
            <div className="flex items-center gap-2 text-xs font-mono" style={{ color: "var(--ink-3)" }}>
              <LayoutGrid size={13} />
              <span>COMPONENTS OVERVIEW</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              组件总览（{ALL_COMPONENT_DOCS.length} 个企业级精炼原语与模式）
            </h1>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              <code>kou_UI</code> 不追求堆砌上百个花哨低频控件，而是精选企业级研发与中后台最高频的{" "}
              <strong>{ALL_COMPONENT_DOCS.length} 个结构原语、零依赖单色图表与高阶工作台</strong>，确保每一处交互严丝合缝。
            </p>
          </header>

          {CATEGORIES.map((cat, idx) => {
            const list = ALL_COMPONENT_DOCS.filter((c) => c.category === cat);
            return (
              <section key={cat} id={`cat-${idx}`} className="space-y-4 scroll-mt-20">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold">{cat}</h2>
                  <KouChip mono>{list.length}</KouChip>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {list.map((comp) => (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => onSelectComponent(comp.id)}
                      className="kou-well p-5 text-left space-y-2 cursor-pointer transition-opacity hover:opacity-90"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold">{comp.name}</span>
                        <span className="font-mono text-xs" style={{ color: "var(--ink-3)" }}>
                          {comp.enName}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: "var(--ink-2)" }}>
                        {comp.summary}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* Individual Component Detailed Spec Page */
        <article className="space-y-9">
          {/* Header & Import Metadata Strip */}
          <header className="space-y-4 pb-6" style={{ borderBottom: "1px solid var(--rule)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2" style={{ color: "var(--ink-3)" }}>
                <button
                  type="button"
                  onClick={() => onSelectComponent("overview")}
                  className="cursor-pointer hover:underline"
                >
                  组件总览
                </button>
                <span>/</span>
                <span>{currentDoc.category}</span>
              </div>
              <KouButton
                variant="secondary"
                size="sm"
                icon={<Code2 size={12} />}
                onClick={() => setExpandAllCode((e) => !e)}
              >
                {expandAllCode ? "收起全部代码" : "展开全部代码"}
              </KouButton>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                {currentDoc.name}
              </h1>
              <span className="font-mono text-base" style={{ color: "var(--ink-3)" }}>
                {currentDoc.enName}
              </span>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              {currentDoc.summary}
            </p>

            {/* Quick Copy Import Bar */}
            <div
              className="px-4 py-2.5 flex items-center justify-between gap-3 font-mono text-xs"
              style={{
                backgroundColor: "var(--vp-well)",
                borderRadius: "var(--ctrl-radius)",
                border: "1px solid var(--rule)"
              }}
            >
              <span className="truncate">{currentDoc.importStatement}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(currentDoc.importStatement);
                  setCopiedImport(true);
                  window.setTimeout(() => setCopiedImport(false), 1400);
                }}
                className="inline-flex items-center gap-1 shrink-0 cursor-pointer"
                style={{ color: "var(--ink-1)" }}
              >
                {copiedImport ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedImport ? "已复制" : "复制引入"}</span>
              </button>
            </div>
          </header>

          {/* When To Use */}
          <section id="doc-when" className="space-y-2.5 scroll-mt-20">
            <h2 className="text-lg font-semibold">何时使用与克制准则</h2>
            <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed pl-4 list-disc" style={{ color: "var(--ink-2)" }}>
              {currentDoc.whenToUse.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>

          {/* Live Interactive Demos */}
          <section className="space-y-5">
            <h2 className="text-lg font-semibold">交互式代码演示</h2>
            {currentDoc.demos.map((demo) => (
              <DemoCard
                key={demo.id}
                id={demo.id}
                title={demo.title}
                description={demo.description}
                tsxCode={demo.tsxCode}
                cssCode={demo.cssCode}
                forceExpanded={expandAllCode}
              >
                {demo.render()}
              </DemoCard>
            ))}
          </section>

          {/* Props API Table */}
          <section id="doc-api" className="space-y-3 scroll-mt-20">
            <h2 className="text-lg font-semibold">API / Props 参数字典</h2>
            <KouDataTable
              columns={PROP_COLUMNS}
              rows={currentDoc.props}
              getRowKey={(r) => r.prop}
            />
          </section>

          {/* Live Computed Design Tokens Table */}
          <section id="doc-tokens" className="space-y-3 scroll-mt-20">
            <h2 className="text-lg font-semibold">关联主题变量（Design Tokens · 实时值）</h2>
            <KouDataTable<LiveTokenRow>
              columns={LIVE_TOKEN_COLUMNS}
              rows={currentDoc.tokens.map((tKey) => ({
                name: tKey,
                value: String(tokens[tKey])
              }))}
              getRowKey={(r) => r.name}
            />
          </section>

          {/* Prev / Next Component Footer */}
          <footer
            className="pt-6 flex items-center justify-between gap-4 text-xs"
            style={{ borderTop: "1px solid var(--rule)" }}
          >
            {prevDoc ? (
              <KouButton
                variant="secondary"
                icon={<ArrowLeft size={13} />}
                onClick={() => onSelectComponent(prevDoc.id)}
              >
                {prevDoc.name} ({prevDoc.enName})
              </KouButton>
            ) : (
              <span />
            )}
            {nextDoc ? (
              <KouButton
                variant="secondary"
                onClick={() => onSelectComponent(nextDoc.id)}
              >
                <span className="inline-flex items-center gap-1.5">
                  {nextDoc.name} ({nextDoc.enName}) <ArrowRight size={13} />
                </span>
              </KouButton>
            ) : null}
          </footer>
        </article>
      )}
    </DocThreeColumnLayout>
  );
}
