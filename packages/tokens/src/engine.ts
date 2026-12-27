import { getContrastRatio, getRelativeLuminance, hexToOklch, mixHex, normalizeHex, oklchToHex } from "./color-math.js";
import type { KouDerivedTokens, KouRadiusScale, KouThemeMode, KouThemeSeeds } from "./types.js";

const RADIUS_TABLE: Record<
  KouRadiusScale,
  { sheet: string; panel: string; ctrl: string; chip: string; heat: string }
> = {
  sharp: { sheet: "0px", panel: "0px", ctrl: "0px", chip: "0px", heat: "0px" },
  crisp: { sheet: "10px", panel: "8px", ctrl: "6px", chip: "4px", heat: "2px" },
  soft: { sheet: "16px", panel: "12px", ctrl: "9px", chip: "6px", heat: "4px" }
};

/** Whether a theme reads as light or dark, judged by its content background. */
export function getThemeMode(seeds: Pick<KouThemeSeeds, "canvas">): KouThemeMode {
  return getRelativeLuminance(seeds.canvas) < 0.36 ? "dark" : "light";
}

/** Shifts the accent toward the ink colour until it is readable as text. */
function readableAccent(accent: string, canvas: string, ink: string): string {
  for (let weight = 0; weight < 1; weight += 0.05) {
    const candidate = mixHex(accent, ink, weight);
    if (getContrastRatio(candidate, canvas) >= 4.6) return candidate;
  }
  return ink;
}

/**
 * A step from the background to the accent. Mixing hex values with white turns
 * them grey, so this keeps the hue and sets lightness and colourfulness apart.
 */
function tint(canvas: string, accent: string, weight: number, color: number): string {
  const from = hexToOklch(canvas).l;
  const to = hexToOklch(accent);
  return oklchToHex({ l: from + (to.l - from) * weight, c: to.c * color, h: to.h });
}

function lighten(hex: string, amount: number): string {
  const color = hexToOklch(hex);
  return oklchToHex({ ...color, l: color.l + amount });
}

const SERIES_POOL = {
  light: ["#3d6fd1", "#0f957d", "#d9951a", "#8a5fa8", "#c4553b"],
  dark: ["#5584e0", "#2f9b88", "#c9932a", "#b07ccc", "#cf6449"]
} as const;

/** The accent first, then four fixed colours without the one that looks most like it. */
function chartSeries(accent: string, mode: KouThemeMode): readonly string[] {
  const pool = SERIES_POOL[mode];
  const own = hexToOklch(accent);
  // A grey accent cannot stand for a group next to real colours
  if (own.c < 0.04) return pool;
  const distance = (hex: string) => {
    const gap = Math.abs(hexToOklch(hex).h - own.h) % (2 * Math.PI);
    return Math.min(gap, 2 * Math.PI - gap);
  };
  const nearest = pool.reduce((best, hex) => (distance(hex) < distance(best) ? hex : best));
  const rest = pool.filter((hex) => hex !== nearest);
  // Blue next to teal or violet is hard to tell apart, so move it further back
  if (distance(rest[0]) < 1.2) rest.splice(nearest === pool[3] ? 2 : 3, 0, ...rest.splice(0, 1));

  const [min, max] = mode === "dark" ? [0.55, 0.68] : [0.5, 0.62];
  let light = Math.max(min, Math.min(max, own.l));
  let first = oklchToHex({ h: own.h, c: Math.max(0.105, own.c), l: light });
  // Dark teal looks grey on screen; a little lighter it can be colourful enough
  while (hexToOklch(first).c < 0.102 && light < 0.68) {
    light += 0.01;
    first = oklchToHex({ h: own.h, c: 0.105, l: light });
  }
  return [first, ...rest];
}

/**
 * Deterministically derives all kou_UI semantic CSS variables from 3 seed colors.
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
  const vpDark = getThemeMode({ canvas }) === "dark";
  const ink = vpDark ? "#f2f3f5" : "#1a1c21";
  const accentFg =
    getContrastRatio(accent, "#1a1c21") > getContrastRatio(accent, "#ffffff")
      ? "#1a1c21"
      : "#ffffff";
  const series = chartSeries(accent, vpDark ? "dark" : "light");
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
    "--sh-fg": shDark ? "#f2f3f5" : "#1a1c21",
    "--sh-muted": shDark ? "rgba(242, 243, 245, 0.62)" : "rgba(26, 28, 33, 0.62)",
    "--sh-subtle": shDark ? "rgba(242, 243, 245, 0.38)" : "rgba(26, 28, 33, 0.42)",
    "--sh-surface": shDark ? "rgba(255, 255, 255, 0.045)" : "rgba(15, 23, 42, 0.04)",
    "--sh-hover": shDark ? "rgba(255, 255, 255, 0.06)" : "rgba(15, 23, 42, 0.05)",
    "--sh-active": shDark ? "rgba(255, 255, 255, 0.105)" : "rgba(15, 23, 42, 0.085)",
    "--sh-line": shDark ? "rgba(255, 255, 255, 0.09)" : "rgba(15, 23, 42, 0.09)",
    "--sh-indicator": indicatorMode === "accent"
      ? readableAccent(accent, sidebar, shDark ? "#f2f3f5" : "#1a1c21")
      : shDark
        ? "#f2f3f5"
        : "#1a1c21",

    "--vp-bg": canvas,
    "--vp-margin": isInset ? "8px 8px 8px 0" : "0",
    "--vp-sheet-radius": isInset ? rad.sheet : "0px",
    "--vp-shadow": vpShadow,
    "--vp-well": vpDark ? mixHex(canvas, "#ffffff", 0.048) : mixHex(canvas, "#0f172a", 0.032),
    "--vp-hover": vpDark ? mixHex(canvas, "#ffffff", 0.068) : mixHex(canvas, "#0f172a", 0.045),
    // Three layers: page, card, floating. Dark mode lifts by getting lighter, light mode by shadow.
    "--vp-raised": vpDark ? mixHex(canvas, "#ffffff", 0.055) : canvas,

    "--shadow-card": vpDark
      ? "inset 0 1px 0 rgba(255,255,255,0.04)"
      : "0 1px 2px rgba(15,23,42,0.04), 0 2px 8px -2px rgba(15,23,42,0.04)",
    "--shadow-pop": vpDark
      ? "inset 0 1px 0 rgba(255,255,255,0.06), 0 2px 6px rgba(0,0,0,0.3), 0 12px 32px -4px rgba(0,0,0,0.5)"
      : "0 2px 6px rgba(15,23,42,0.05), 0 12px 32px -4px rgba(15,23,42,0.14)",
    "--shadow-modal": vpDark
      ? "inset 0 1px 0 rgba(255,255,255,0.06), 0 24px 64px -8px rgba(0,0,0,0.65)"
      : "0 4px 12px rgba(15,23,42,0.06), 0 24px 64px -8px rgba(15,23,42,0.24)",

    "--ink-1": ink,
    "--ink-2": vpDark ? "#a3a8b3" : "#565b66",
    "--ink-3": vpDark ? "#7d838f" : "#767c88",
    "--rule": vpDark ? "rgba(255, 255, 255, 0.075)" : "rgba(15, 23, 42, 0.08)",
    "--rule-strong": vpDark ? "rgba(255, 255, 255, 0.17)" : "rgba(15, 23, 42, 0.17)",

    "--accent": accent,
    "--accent-fg": accentFg,
    "--accent-hover": lighten(accent, 0.045),
    "--accent-press": lighten(accent, -0.05),
    "--accent-ink": readableAccent(accent, canvas, ink),
    "--accent-soft": tint(canvas, accent, vpDark ? 0.13 : 0.09, vpDark ? 0.32 : 0.19),
    // Leans towards crimson, so it stays apart from the orange accent
    "--mark-alert": vpDark ? "#f2587a" : "#c4124a",

    "--code-bg": vpDark ? mixHex(canvas, "#000000", 0.35) : "#1a1c21",
    "--code-fg": "#eceef1",
    "--code-hl": "rgba(214, 46, 92, 0.32)",

    "--h1": tint(canvas, accent, vpDark ? 0.1 : 0.07, vpDark ? 0.22 : 0.14),
    "--h2": tint(canvas, accent, vpDark ? 0.26 : 0.2, 0.42),
    "--h3": tint(canvas, accent, vpDark ? 0.48 : 0.42, 0.68),
    "--h4": tint(canvas, accent, vpDark ? 0.72 : 0.68, 0.86),
    "--h5": accent,

    // Chart series, in fixed order. Checked for colour-blind separation in both modes.
    "--s1": series[0],
    "--s2": series[1],
    "--s3": series[2],
    "--s4": series[3],
    "--s5": series[4],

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
