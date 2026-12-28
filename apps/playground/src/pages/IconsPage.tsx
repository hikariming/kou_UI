import { useState } from "react";
import { Check, Copy, Search } from "lucide-react";
import { KouButton, KouDrawer, KouInput, KouSegmented, KouSwitch } from "@kou-ui/react";
import { createKouIcon } from "@kou-ui/react/icons";
import { kouIconSvg, KOU_ICON_SETS, type KouIconData, type KouIconSet } from "@kou-ui/tokens/icons";
import { DocPageLayout } from "../components/DocLayout.js";
import { IconConstruction, IconRules } from "../components/IconArt.js";
import { ICON_NAMES } from "../data/icon-names.js";
import { FrameworkSwitch, useFramework, type Framework } from "../framework.js";

const SET_NAMES: Readonly<Record<KouIconSet["id"], string>> = { industry: "工业", project: "项目管理", finance: "金融" };
const SIZES = ["16", "20", "24", "32"] as const;
type IconSize = (typeof SIZES)[number];

const componentName = (icon: KouIconData) => `KouIcon${icon.id[0].toUpperCase()}${icon.id.slice(1)}`;

const ENTRIES = KOU_ICON_SETS.map((set) => ({
  ...set,
  icons: set.icons.map((icon) => ({ icon, Icon: createKouIcon(icon), component: componentName(icon), name: ICON_NAMES[icon.id] }))
}));
type Entry = (typeof ENTRIES)[number]["icons"][number];

const TOTAL = ENTRIES.reduce((sum, set) => sum + set.icons.length, 0);

function usage(component: string, framework: Framework, size: string, seal: boolean): string {
  const load = `import { ${component} } from "@kou-ui/${framework}/icons";`;
  const mark = seal ? " seal" : "";
  return framework === "react"
    ? `${load}\n\n<${component} size={${size}}${mark} />`
    : `<script setup lang="ts">\n${load}\n</script>\n\n<template>\n  <${component} :size="${size}"${mark} />\n</template>`;
}

function CopyButton({ text, label, primary = false }: { text: string; label: string; primary?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };
  return (
    <KouButton variant={primary ? "primary" : "secondary"} icon={copied ? <Check size={13} /> : <Copy size={13} />} onClick={copy}>
      {copied ? "已复制" : label}
    </KouButton>
  );
}

export function IconsPage() {
  const [framework, chooseFramework] = useFramework();
  const [query, setQuery] = useState("");
  const [size, setSize] = useState<IconSize>("32");
  const [seal, setSeal] = useState(true);
  const [picked, setPicked] = useState<Entry | null>(null);
  const [open, setOpen] = useState(false);

  const words = query.trim().toLowerCase();
  const shown = ENTRIES.map((set) => ({
    ...set,
    icons: set.icons.filter((entry) => `${entry.name} ${entry.icon.id}`.toLowerCase().includes(words))
  })).filter((set) => set.icons.length > 0);
  const code = picked ? usage(picked.component, framework, size, seal) : "";

  return (
    <DocPageLayout tocAnchors={[...shown.map((set) => ({ id: `icons-${set.id}`, label: SET_NAMES[set.id] })), { id: "icons-rules", label: "画法" }]}>
      <div className="space-y-10">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">图标</h1>
            <FrameworkSwitch value={framework} onChange={chooseFramework} />
          </div>
          <p className="text-base" style={{ color: "var(--ink-2)" }}>
            {TOTAL} 个工业、项目管理和金融图标。线条切角，只有一处实心，像盖了一方印。
          </p>
          <p className="text-sm" style={{ color: "var(--ink-2)" }}>
            搜索、设置这类通用图标，建议搭配{" "}
            <a href="https://lucide.dev" target="_blank" rel="noreferrer" className="kou-hit underline underline-offset-2">
              Lucide
            </a>
          </p>
        </header>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <KouInput
            className="w-full sm:w-60"
            leadingIcon={<Search size={14} />}
            placeholder="搜索图标"
            aria-label="搜索图标"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <KouSegmented value={size} onChange={setSize} options={SIZES.map((value) => ({ value, label: value }))} />
          <span className="inline-flex items-center gap-2 text-[13px]">
            <KouSwitch checked={seal} onChange={setSeal} label="实心用主色" />
            <span aria-hidden="true">实心用主色</span>
          </span>
        </div>

        {shown.map((set) => (
          <section key={set.id} id={`icons-${set.id}`} className="scroll-mt-20">
            <h2 className="pb-4 text-base font-semibold">
              {SET_NAMES[set.id]}
              <span className="ml-2 font-mono text-xs font-normal" style={{ color: "var(--ink-3)" }}>{set.icons.length}</span>
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-[repeat(auto-fill,minmax(116px,1fr))] gap-2">
              {set.icons.map((entry) => (
                <button
                  key={entry.icon.id}
                  type="button"
                  onClick={() => {
                    setPicked(entry);
                    setOpen(true);
                  }}
                  className="doc-tile flex flex-col text-center text-xs cursor-pointer min-w-0"
                >
                  <span className="doc-tile-art h-[88px] w-full flex items-center justify-center">
                    <entry.Icon size={Number(size)} seal={seal} />
                  </span>
                  <span className="mt-2 mb-3 block w-full px-1 hyphens-auto wrap-anywhere" style={{ color: "var(--ink-2)" }}>{entry.name}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
        {shown.length === 0 ? <p className="text-sm" style={{ color: "var(--ink-2)" }}>没有找到图标，换个词试试</p> : null}

        <section id="icons-rules" className="scroll-mt-20">
          <h2 className="pb-4 text-base font-semibold">画法</h2>
          <IconRules />
        </section>
      </div>

      <KouDrawer
        open={open}
        onClose={() => setOpen(false)}
        title={picked?.name ?? "图标"}
        footer={
          picked ? (
            <>
              <CopyButton key={`svg-${picked.icon.id}`} text={kouIconSvg(picked.icon, { size: Number(size) })} label="复制 SVG" />
              <CopyButton key={`code-${picked.icon.id}`} text={code} label="复制代码" primary />
            </>
          ) : null
        }
      >
        {picked ? (
          <div className="space-y-5">
            <IconConstruction icon={picked.icon} />
            <div className="flex items-end gap-6">
              {SIZES.map((value) => (
                <span key={value} className="flex flex-col items-center gap-2 font-mono text-xs" style={{ color: "var(--ink-3)" }}>
                  <picked.Icon size={Number(value)} seal={seal} style={{ color: "var(--ink-1)" }} />
                  {value}
                </span>
              ))}
            </div>
            <pre className="kou-code p-4 m-0 font-mono text-xs leading-6 whitespace-pre-wrap wrap-anywhere">{code}</pre>
          </div>
        ) : null}
      </KouDrawer>
    </DocPageLayout>
  );
}
