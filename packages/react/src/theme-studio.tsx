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
import { useKouLocale } from "./locale-context.js";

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
  const { t, nameOf } = useKouLocale();
  const current = swatches.find((item) => item.hex.toLowerCase() === value.toLowerCase());
  return (
    <div className="space-y-3 text-xs">
      <div className="space-y-0.5">
        <div className="font-semibold">
          {title} <code className="font-mono font-normal opacity-65">{tokenName}</code>
        </div>
        <div style={{ color: "var(--ink-2)" }}>{current ? nameOf(current.name) : t("custom")} · {value.toLowerCase()}</div>
      </div>
      <div className="flex flex-wrap gap-2">
        {swatches.map((item) => {
          const picked = item.hex.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={item.hex}
              type="button"
              title={`${nameOf(item.name)} (${item.hex})`}
              aria-label={nameOf(item.name)}
              aria-pressed={picked}
              onClick={() => onChange(item.hex)}
              className="w-6 h-6 cursor-pointer"
              style={{
                backgroundColor: item.hex,
                borderRadius: "var(--chip-radius)",
                border: "1px solid rgba(128,128,128,0.28)",
                boxShadow: picked
                  ? "0 0 0 2px var(--vp-bg), 0 0 0 3.5px var(--ink-1)"
                  : "none"
              }}
            />
          );
        })}
      </div>
      <label
        className="inline-flex items-center gap-2 cursor-pointer"
        style={{ color: "var(--ink-2)" }}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-6 cursor-pointer border-0 bg-transparent p-0"
        />
        {t("ownColor")}
      </label>
    </div>
  );
}

export interface KouThemeStudioProps {
  defaultExpanded?: boolean;
}

export function KouThemeStudio({ defaultExpanded = true }: KouThemeStudioProps) {
  const { t, nameOf } = useKouLocale();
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
      className="p-5 sm:p-6 space-y-6"
      style={{
        border: "1px solid var(--rule-strong)",
        borderRadius: "var(--panel-radius)",
        backgroundColor: "var(--vp-bg)"
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold">{t("theme")}</span>

        <div className="flex items-center gap-2">
          <KouButton
            variant="secondary"
            size="sm"
            onClick={() => setShowCss((v) => !v)}
          >
            {showCss ? t("hideCss") : t("showCss")}
          </KouButton>
          <KouButton
            variant="ghost"
            size="sm"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? t("collapse") : t("expand")}
          </KouButton>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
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
                  {nameOf(preset.name)}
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
            </button>
          );
        })}
      </div>

      {expanded ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <SwatchPickerGrid
              title={t("sidebar")}
              tokenName="--sh-bg"
              swatches={KOU_SIDEBAR_SWATCHES}
              value={seeds.sidebar}
              onChange={(hex) => updateSeeds({ sidebar: hex })}
            />
          </div>
          <div>
            <SwatchPickerGrid
              title={t("canvas")}
              tokenName="--vp-bg"
              swatches={KOU_CANVAS_SWATCHES}
              value={seeds.canvas}
              onChange={(hex) => updateSeeds({ canvas: hex })}
            />
          </div>
          <div>
            <SwatchPickerGrid
              title={t("accent")}
              tokenName="--accent"
              swatches={KOU_ACCENT_SWATCHES}
              value={seeds.accent}
              onChange={(hex) => updateSeeds({ accent: hex })}
            />
          </div>
          <div
            className="md:col-span-3 pt-6 flex flex-wrap gap-x-10 gap-y-3 text-xs"
            style={{ borderTop: "1px solid var(--rule)" }}
          >
              <div className="flex flex-wrap items-center gap-3">
                <span style={{ color: "var(--ink-2)" }}>{t("canvas")}</span>
                <KouSegmented<KouShellMode>
                  value={seeds.shellMode}
                  onChange={(mode) => updateSeeds({ shellMode: mode })}
                  options={[
                    { value: "inset", label: t("floating") },
                    { value: "flush", label: t("flush") }
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span style={{ color: "var(--ink-2)" }}>{t("indicator")}</span>
                <KouSegmented<KouIndicatorMode>
                  value={seeds.indicatorMode}
                  onChange={(ind) => updateSeeds({ indicatorMode: ind })}
                  options={[
                    { value: "accent", label: t("accent") },
                    { value: "ink", label: t("blackWhite") }
                  ]}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span style={{ color: "var(--ink-2)" }}>{t("radius")}</span>
                <KouSegmented<KouRadiusScale>
                  value={seeds.radius}
                  onChange={(rad) => updateSeeds({ radius: rad })}
                  options={[
                    { value: "sharp", label: t("square") },
                    { value: "crisp", label: t("small") },
                    { value: "soft", label: t("large") }
                  ]}
                />
              </div>
          </div>
        </div>
      ) : null}

      {showCss ? (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span style={{ color: "var(--ink-2)" }}>
              {t("pasteCss")}
            </span>
            <KouButton variant="primary" size="sm" onClick={handleCopyCss}>
              {copied ? t("copied") : t("copyCss")}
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
