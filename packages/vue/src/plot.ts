import { onBeforeUnmount, onMounted, ref, type Ref } from "vue";
import type { KouPlotPalette } from "./types.js";

/** Series colours in a fixed order; a sixth series should be merged into "其他". */
const SERIES = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s5)"] as const;
const FEW_SHADES = ["var(--h5)", "var(--h3)", "var(--h2)"] as const;
const SHADES = ["var(--h5)", "var(--h4)", "var(--h3)", "var(--h2)", "var(--rule-strong)"] as const;

export function colorsFor(palette: KouPlotPalette, count: number): readonly string[] {
  if (palette === "series") return SERIES;
  return count <= FEW_SHADES.length ? FEW_SHADES : SHADES;
}

export const plain = (value: number) => value.toLocaleString("zh-CN");

export const PLOT_TOP = 10;
export const PLOT_BOTTOM = 28;

export interface PlotGeometry {
  toX: (idx: number) => number;
  toY: (value: number) => number;
  slot: number;
  hover: number | null;
  left: number;
}

/** Follows the real width of an element, so charts fill it and text keeps its size. */
export function useWidth(el: Readonly<Ref<HTMLElement | null>>, initial: number, min = 120) {
  const width = ref(initial);
  let observer: ResizeObserver | undefined;
  onMounted(() => {
    if (!el.value || typeof ResizeObserver === "undefined") return;
    observer = new ResizeObserver(([entry]) => {
      width.value = Math.max(min, Math.round(entry.contentRect.width));
    });
    observer.observe(el.value);
  });
  onBeforeUnmount(() => observer?.disconnect());
  return width;
}

/** Round axis values that cover max, for example 0, 200, 400, 600. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1];
  const rough = max / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? rough;
  const steps = Math.ceil(max / step - 1e-9);
  return Array.from({ length: steps + 1 }, (_, i) => Number((i * step).toPrecision(12)));
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Smooth line through every point. The slopes are limited (Fritsch–Carlson),
 * so the line never rises above or dips below the data.
 */
export function smoothPath(points: readonly Point[]): string {
  if (points.length === 0) return "";
  const slopes = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x || 1));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i] ?? 0;
    const after = slopes[i] ?? before;
    if (before * after <= 0) return 0;
    return (2 * before * after) / (before + after);
  });
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x} ${p.y}`;
      const prev = points[i - 1];
      const third = (p.x - prev.x) / 3;
      return `C${prev.x + third} ${prev.y + tangents[i - 1] * third} ${p.x - third} ${p.y - tangents[i] * third} ${p.x} ${p.y}`;
    })
    .join(" ");
}
