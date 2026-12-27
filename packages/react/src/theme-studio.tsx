import { useState } from "react";
import {
  KOU_ACCENT_SWATCHES,
  KOU_CANVAS_SWATCHES,
  KOU_SIDEBAR_SWATCHES,
  type KouColorSwatch,
  type KouIndicatorMode,
  type KouRadiusScale,
  type KouShellMode
} from "@kou-ui/tokens";
import { useKouTheme } from "./theme-context.js";
import { KouButton, KouSegmented } from "./primitives.js";

function findSwatchLabel(list: readonly KouColorSwatch[], hex: string): string {
  const hit = list.find((s) => s.hex.toLowerCase() === hex.toLowerCase());
  return hit ? `${hit.name} · ${hex.toLowerCase()}` : `自定义 · ${hex.toLowerCase()}`;
}

interface SwatchPickerGridProps {
  title: string;
  tokenName: string;
  swatches: readonly KouColorSwatch[];
  value: string;
  onChange: (hex: string) => void;
}

function SwatchPickerGrid({
  title,
  tokenName,
  swatches,
  value,
  onChange
}: SwatchPickerGridProps) {
  return (
    <div
      className="p-3.5 space-y-2.5 flex flex-col justify-between"
      style={{
        backgroundColor: "var(--vp-well)",
        borderRadius: "var(--panel-radius)",
        border: "1px solid var(--rule)"
      }}
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
          <span className="font-semibold whitespace-nowrap">
            {title}{" "}
            <code className="font-mono opacity-65">{tokenName}</code>
          </span>
          <span className="font-mono whitespace-nowrap" style={{ color: "var(--ink-2)" }}>
            {findSwatchLabel(swatches, value)}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {swatches.map((item) => {
            const picked = item.hex.toLowerCase() === value.toLowerCase();
            return (
              <button
                key={item.hex}
                type="button"
                title={`${item.name} (${item.hex})`}
                onClick={() => onChange(item.hex)}
                className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs cursor-pointer transition-colors ${
                  picked ? "font-semibold" : "font-normal"
                }`}
                style={{
                  borderRadius: "var(--chip-radius)",
                  backgroundColor: picked ? "var(--vp-bg)" : "transparent",
                  color: picked ? "var(--ink-1)" : "var(--ink-2)",
                  border: picked
                    ? "1px solid var(--ink-1)"
                    : "1px solid var(--rule-strong)"
                }}
              >
                <span
                  className="w-3.5 h-3.5 shrink-0"
                  style={{
                    backgroundColor: item.hex,
                    borderRadius: "2px",
                    border: "1px solid rgba(128,128,128,0.28)"
                  }}
                />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="pt-2 flex items-center justify-between text-xs"
        style={{ borderTop: "1px solid var(--rule)", color: "var(--ink-2)" }}
      >
        <span>自由拾色（自动计算反白与热力墨阶）</span>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-6 cursor-pointer border-0 bg-transparent p-0"
          aria-label={title}
        />
      </div>
    </div>
  );
}

export interface KouThemeStudioProps {
  defaultExpanded?: boolean;
}

export function KouThemeStudio({ defaultExpanded = true }: KouThemeStudioProps) {
  const {
    activePresetId,
    seeds,
    officialThemes,
    setPreset,
    updateSeeds,
    exportCss
  } = useKouTheme();

  const [expanded, setExpanded] = useState(defaultExpanded);
  const [showCss, setShowCss] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyCss = () => {
    const css = exportCss();
    navigator.clipboard?.writeText(css);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section
      className="p-4 sm:p-5 space-y-4"
      style={{
        border: "1px solid var(--rule-strong)",
        borderRadius: "var(--panel-radius)",
        backgroundColor: "var(--vp-bg)"
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">
              kou_UI 三原色主题引擎（3-Seed Live Theme Studio）
            </span>
            <span
              className="font-mono text-xs px-2 py-0.5"
              style={{
                backgroundColor: "var(--vp-well)",
                borderRadius: "var(--chip-radius)",
                color: "var(--ink-2)"
              }}
            >
              {seeds.sidebar} × {seeds.canvas} × {seeds.accent}
            </span>
          </div>
          <p className="text-xs" style={{ color: "var(--ink-2)" }}>
            仅需给定 3 个种子色（侧栏托盘、主画布、唯一主色），自动推导 35 项 WCAG 高对比度语义变量与 5 阶单色热力图。
          </p>
        </div>

        <div className="flex items-center gap-2">
          <KouButton
            variant="secondary"
            size="sm"
            onClick={() => setShowCss((v) => !v)}
          >
            {showCss ? "隐藏 CSS" : "导出 CSS Tokens"}
          </KouButton>
          <KouButton
            variant="ghost"
            size="sm"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "收起配盘" : "展开配盘"}
          </KouButton>
        </div>
      </div>

      {/* 3 Official Themes Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {officialThemes.map((preset) => {
          const isCurrent = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setPreset(preset.id)}
              className="p-3 text-left cursor-pointer transition-colors space-y-1.5"
              style={{
                borderRadius: "var(--panel-radius)",
                backgroundColor: isCurrent ? "var(--vp-well)" : "transparent",
                border: isCurrent
                  ? "1.5px solid var(--ink-1)"
                  : "1px solid var(--rule-strong)"
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold">
                  {preset.name}{" "}
                  <span className="font-mono font-normal" style={{ color: "var(--ink-3)" }}>
                    {preset.nameEn}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className="w-3 h-3 rounded-full border border-black/20"
                    style={{ backgroundColor: preset.seeds.sidebar }}
                  />
                  <span
                    className="w-3 h-3 rounded-full border border-black/20"
                    style={{ backgroundColor: preset.seeds.canvas }}
                  />
                  <span
                    className="w-3 h-3 rounded-full border border-black/20"
                    style={{ backgroundColor: preset.seeds.accent }}
                  />
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "var(--ink-2)" }}>
                {preset.tagline}
              </p>
            </button>
          );
        })}
      </div>

      {expanded ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 pt-1">
          <div className="xl:col-span-5">
            <SwatchPickerGrid
              title="1. 侧边栏漆底"
              tokenName="--sh-bg"
              swatches={KOU_SIDEBAR_SWATCHES}
              value={seeds.sidebar}
              onChange={(hex) => updateSeeds({ sidebar: hex })}
            />
          </div>
          <div className="xl:col-span-4">
            <SwatchPickerGrid
              title="2. 主视口纸面"
              tokenName="--vp-bg"
              swatches={KOU_CANVAS_SWATCHES}
              value={seeds.canvas}
              onChange={(hex) => updateSeeds({ canvas: hex })}
            />
          </div>
          <div className="xl:col-span-3 space-y-3">
            <SwatchPickerGrid
              title="3. 唯一主印记色"
              tokenName="--accent"
              swatches={KOU_ACCENT_SWATCHES}
              value={seeds.accent}
              onChange={(hex) => updateSeeds({ accent: hex })}
            />
            <div
              className="p-3.5 space-y-2.5 text-xs"
              style={{
                backgroundColor: "var(--vp-well)",
                borderRadius: "var(--panel-radius)",
                border: "1px solid var(--rule)"
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span style={{ color: "var(--ink-2)" }}>视口壳层接合</span>
                <KouSegmented<KouShellMode>
                  value={seeds.shellMode}
                  onChange={(mode) => updateSeeds({ shellMode: mode })}
                  options={[
                    { value: "inset", label: "悬浮内嵌" },
                    { value: "flush", label: "齐平直通" }
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span style={{ color: "var(--ink-2)" }}>侧栏激活竖标</span>
                <KouSegmented<KouIndicatorMode>
                  value={seeds.indicatorMode}
                  onChange={(ind) => updateSeeds({ indicatorMode: ind })}
                  options={[
                    { value: "accent", label: "朱印主色" },
                    { value: "ink", label: "纯白/纯墨" }
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span style={{ color: "var(--ink-2)" }}>几何圆角尺度</span>
                <KouSegmented<KouRadiusScale>
                  value={seeds.radius}
                  onChange={(rad) => updateSeeds({ radius: rad })}
                  options={[
                    { value: "sharp", label: "0px 直角" },
                    { value: "crisp", label: "6px 精密" },
                    { value: "soft", label: "12px 柔和" }
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {showCss ? (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: "var(--ink-2)" }}>
              可直接粘贴到任意 React / Vue 3 / HTML 项目的 CSS 变量定义：
            </span>
            <KouButton variant="primary" size="sm" onClick={handleCopyCss}>
              {copied ? "已复制 ✓" : "复制 CSS 变量"}
            </KouButton>
          </div>
          <pre className="kou-code p-3.5 font-mono text-xs overflow-x-auto leading-relaxed">
            {exportCss()}
          </pre>
        </div>
      ) : null}
    </section>
  );
}
