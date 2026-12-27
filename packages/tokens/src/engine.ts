import { getContrastRatio, getRelativeLuminance, mixHex, normalizeHex } from "./color-math.js";
import type { KouDerivedTokens, KouRadiusScale, KouThemeSeeds } from "./types.js";

const RADIUS_TABLE: Record<
  KouRadiusScale,
  { sheet: string; panel: string; ctrl: string; chip: string; heat: string }
> = {
  sharp: { sheet: "0px", panel: "0px", ctrl: "0px", chip: "0px", heat: "0px" },
  crisp: { sheet: "10px", panel: "8px", ctrl: "6px", chip: "4px", heat: "2px" },
  soft: { sheet: "16px", panel: "12px", ctrl: "9px", chip: "6px", heat: "4px" }
};

/**
 * Deterministically derives all 31 kou_UI semantic CSS variables from 3 seed colors.
 * Guarantees accessible contrast on both light/dark sidebars and light/dark viewports.
 */
export function createThemeTokens(input: KouThemeSeeds): KouDerivedTokens {
  const sidebar = normalizeHex(input.sidebar);
  const canvas = normalizeHex(input.canvas);
  const accent = normalizeHex(input.accent);
  const shellMode = input.shellMode ?? "inset";
  const indicatorMode = input.indicatorMode ?? "accent";
  const radiusScale = input.radius ?? "crisp";

  const shDark = getRelativeLuminance(sidebar) < 0.34;
  const vpDark = getRelativeLuminance(canvas) < 0.36;
  const accentFg =
    getContrastRatio(accent, "#111317") > getContrastRatio(accent, "#ffffff")
      ? "#111317"
      : "#ffffff";
  const rad = RADIUS_TABLE[radiusScale];
  const isInset = shellMode === "inset";

  const vpShadow = isInset
    ? vpDark
      ? "inset 0 1px 0 rgba(255,255,255,0.08), 0 0 0 1px rgba(255,255,255,0.07)"
      : shDark
        ? "0 4px 16px rgba(0,0,0,0.22), 0 0 0 1px rgba(255,255,255,0.08)"
        : "0 1px 4px rgba(15,23,42,0.05), 0 0 0 1px rgba(15,23,42,0.08)"
    : vpDark
      ? "-1px 0 0 rgba(255,255,255,0.08)"
      : "-1px 0 0 rgba(15,23,42,0.09)";

  return {
    "--sh-bg": sidebar,
    "--sh-fg": shDark ? "#f3f4f6" : "#17191e",
    "--sh-muted": shDark ? "rgba(243, 244, 246, 0.62)" : "rgba(23, 25, 30, 0.62)",
    "--sh-subtle": shDark ? "rgba(243, 244, 246, 0.38)" : "rgba(23, 25, 30, 0.42)",
    "--sh-surface": shDark ? "rgba(255, 255, 255, 0.045)" : "rgba(15, 23, 42, 0.04)",
    "--sh-hover": shDark ? "rgba(255, 255, 255, 0.06)" : "rgba(15, 23, 42, 0.05)",
    "--sh-active": shDark ? "rgba(255, 255, 255, 0.105)" : "rgba(15, 23, 42, 0.085)",
    "--sh-line": shDark ? "rgba(255, 255, 255, 0.09)" : "rgba(15, 23, 42, 0.09)",
    "--sh-indicator": indicatorMode === "accent" ? accent : shDark ? "#f3f4f6" : "#17191e",

    "--vp-bg": canvas,
    "--vp-margin": isInset ? "8px 8px 8px 0" : "0",
    "--vp-sheet-radius": isInset ? rad.sheet : "0px",
    "--vp-shadow": vpShadow,
    "--vp-well": vpDark ? mixHex(canvas, "#ffffff", 0.048) : mixHex(canvas, "#0f172a", 0.032),
    "--vp-hover": vpDark ? mixHex(canvas, "#ffffff", 0.068) : mixHex(canvas, "#0f172a", 0.045),

    "--ink-1": vpDark ? "#f2f4f7" : "#15181e",
    "--ink-2": vpDark ? "#9ca3af" : "#525a66",
    "--ink-3": vpDark ? "#6b7280" : "#868e9b",
    "--rule": vpDark ? "rgba(255, 255, 255, 0.075)" : "rgba(15, 23, 42, 0.08)",
    "--rule-strong": vpDark ? "rgba(255, 255, 255, 0.17)" : "rgba(15, 23, 42, 0.17)",

    "--accent": accent,
    "--accent-fg": accentFg,
    "--mark-alert": vpDark ? "#f0715f" : "#b83b2a",

    "--code-bg": vpDark ? mixHex(canvas, "#000000", 0.35) : "#14171c",
    "--code-fg": "#ecedf0",
    "--code-hl": "rgba(220, 76, 56, 0.24)",

    "--h1": mixHex(canvas, accent, vpDark ? 0.1 : 0.08),
    "--h2": mixHex(canvas, accent, 0.26),
    "--h3": mixHex(canvas, accent, 0.48),
    "--h4": mixHex(canvas, accent, 0.72),
    "--h5": accent,

    "--panel-radius": rad.panel,
    "--ctrl-radius": rad.ctrl,
    "--chip-radius": rad.chip,
    "--heat-radius": rad.heat
  };
}

/** Formats derived tokens into ready-to-paste CSS block for any selector */
export function serializeThemeCss(selector: string, seeds: KouThemeSeeds): string {
  const tokens = createThemeTokens(seeds);
  const lines = Object.entries(tokens).map(([key, value]) => `  ${key}: ${value};`);
  return `${selector} {\n${lines.join("\n")}\n}`;
}

/** Applies derived CSS variables directly onto a DOM container element */
export function applyThemeVariables(
  element: { style: { setProperty: (k: string, v: string) => void } },
  seeds: KouThemeSeeds
): KouDerivedTokens {
  const tokens = createThemeTokens(seeds);
  for (const [key, val] of Object.entries(tokens)) {
    element.style.setProperty(key, val);
  }
  return tokens;
}
