import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Copy } from "lucide-react";
import {
  KouButton,
  KouDataTable,
  useKouTheme,
  type KouTableColumn
} from "@kou-ui/react";
import {
  DemoCard,
  DocPageLayout,
  type DocTocAnchor
} from "../components/DocLayout.js";
import { ComponentArt } from "../components/ComponentArt.js";
import { FrameworkSwitch, useFramework } from "../framework.js";
import { useVueCode, VueDemo } from "../components/VueDemo.js";
import type { ComponentPropRow } from "../data/component-doc-types.js";
import { ALL_COMPONENT_DOCS, CATEGORIES } from "../data/component-docs.js";
import { vueProps } from "../data/vue-props.js";


const PROP_COLUMNS: readonly KouTableColumn<ComponentPropRow>[] = [
  {
    key: "prop",
    header: "参数",
    mono: true,
    render: (r) => <span className="font-semibold">{r.prop}</span>
  },
  {
    key: "description",
    header: "说明",
    render: (r) => (
      <span className="block min-w-[8em]" style={{ color: "var(--ink-2)" }}>
        {r.description}
      </span>
    )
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
    header: "变量",
    mono: true,
    render: (r) => <span className="font-semibold">{r.name}</span>
  },
  {
    key: "value",
    header: "当前值",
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
  const [copiedImport, setCopiedImport] = useState(false);
  const [framework, chooseFramework] = useFramework();

  const currentIdx = ALL_COMPONENT_DOCS.findIndex((c) => c.id === activeComponentId);
  const currentDoc = currentIdx >= 0 ? ALL_COMPONENT_DOCS[currentIdx] : null;
  const prevDoc = currentIdx > 0 ? ALL_COMPONENT_DOCS[currentIdx - 1] : null;
  const nextDoc =
    currentIdx >= 0 && currentIdx < ALL_COMPONENT_DOCS.length - 1
      ? ALL_COMPONENT_DOCS[currentIdx + 1]
      : null;

  const vueCode = useVueCode(currentDoc?.id);

  const importStatement = currentDoc?.importStatement.replace("@kou-ui/react", `@kou-ui/${framework}`) ?? "";

  const tocAnchors: readonly DocTocAnchor[] = currentDoc
    ? [
        ...(framework === "vue" ? ["vue-demo"] : currentDoc.demos.map((d) => d.id)).map((id) => ({ id, label: "示例" })),
        { id: "doc-when", label: "什么时候用" },
        { id: "doc-api", label: "参数" },
        { id: "doc-tokens", label: "主题变量" }
      ]
    : CATEGORIES.map((cat) => ({ id: `cat-${cat}`, label: cat }));

  return (
    <DocPageLayout tocAnchors={tocAnchors}>
      {!currentDoc ? (
        <div className="space-y-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">组件</h1>
            <FrameworkSwitch value={framework} onChange={chooseFramework} />
          </div>
          {CATEGORIES.map((cat) => (
            <section key={cat} id={`cat-${cat}`} className="scroll-mt-20">
              <h2 className="pb-4 text-base font-semibold">{cat}</h2>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-8">
                {ALL_COMPONENT_DOCS.filter((c) => c.category === cat).map((comp) => (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => onSelectComponent(comp.id)}
                    className="doc-tile flex flex-col text-left text-[13px] leading-relaxed cursor-pointer"
                  >
                    <span className="doc-tile-art block w-full overflow-hidden">
                      <ComponentArt id={comp.id} />
                    </span>
                    <span className="mt-3 text-sm font-semibold">{comp.name}</span>
                    <span className="mt-0.5" style={{ color: "var(--ink-2)" }}>
                      {comp.summary}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <article className="space-y-12">
          <header className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold tracking-tight">{currentDoc.name}</h1>
              <FrameworkSwitch value={framework} onChange={chooseFramework} />
            </div>
            <p className="text-base" style={{ color: "var(--ink-2)" }}>
              {currentDoc.summary}
            </p>
            <button
              type="button"
              title="复制引入语句"
              onClick={() => {
                navigator.clipboard?.writeText(importStatement);
                setCopiedImport(true);
                window.setTimeout(() => setCopiedImport(false), 1400);
              }}
              className="kou-hit max-w-full inline-flex items-center gap-2 font-mono text-xs text-left cursor-pointer"
              style={{ color: "var(--ink-2)" }}
            >
              <span className="break-all">{importStatement}</span>
              {copiedImport ? (
                <Check size={12} className="shrink-0" />
              ) : (
                <Copy size={12} className="shrink-0" />
              )}
            </button>
          </header>

          {framework === "vue" ? (
            <VueDemo
              key={currentDoc.id}
              id={currentDoc.id}
              otherCodes={[
                { label: "React", code: currentDoc.demos.map((d) => d.tsxCode).join("\n\n") },
                { label: "HTML", code: currentDoc.demos.find((d) => d.cssCode)?.cssCode }
              ]}
            />
          ) : currentDoc.demos.map((demo) => (
            <DemoCard
              key={demo.id}
              id={demo.id}
              title={demo.title}
              description={demo.description}
              codes={[
                { label: "React", code: demo.tsxCode },
                { label: "Vue", code: vueCode },
                { label: "HTML", code: demo.cssCode }
              ]}
            >
              {demo.render()}
            </DemoCard>
          ))}

          <section id="doc-when" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">什么时候用</h2>
            <ul
              className="space-y-1.5 text-sm leading-relaxed pl-4 list-disc"
              style={{ color: "var(--ink-2)" }}
            >
              {currentDoc.whenToUse.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>

          <section id="doc-api" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">参数</h2>
            <KouDataTable
              columns={PROP_COLUMNS}
              rows={framework === "vue" ? vueProps(currentDoc.id, currentDoc.props) : currentDoc.props}
              getRowKey={(r) => r.prop}
            />
          </section>

          <section id="doc-tokens" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">用到的主题变量</h2>
            <KouDataTable<LiveTokenRow>
              columns={LIVE_TOKEN_COLUMNS}
              rows={currentDoc.tokens.map((tKey) => ({
                name: tKey,
                value: String(tokens[tKey])
              }))}
              getRowKey={(r) => r.name}
            />
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {prevDoc ? (
              <KouButton
                variant="ghost"
                icon={<ArrowLeft size={13} />}
                onClick={() => onSelectComponent(prevDoc.id)}
              >
                {prevDoc.name}
              </KouButton>
            ) : (
              <span />
            )}
            {nextDoc ? (
              <KouButton variant="ghost" onClick={() => onSelectComponent(nextDoc.id)}>
                <span className="inline-flex items-center gap-1.5">
                  {nextDoc.name} <ArrowRight size={13} />
                </span>
              </KouButton>
            ) : null}
          </footer>
        </article>
      )}
    </DocPageLayout>
  );
}
