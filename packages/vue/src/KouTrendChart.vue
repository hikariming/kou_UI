<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import { useWidth } from "./plot.js";
import type { KouTrendPoint } from "./types.js";

const { points, maxValue = 100, thresholdValue = 80 } = defineProps<{
  title: string;
  primaryLegend: string;
  secondaryLegend?: string;
  points: readonly KouTrendPoint[];
  maxValue?: number;
  thresholdValue?: number;
}>();

const X_START = 36;
const Y_TOP = 20;
const Y_BOTTOM = 130;

const hover = ref<number | null>(null);
const width = useWidth(useTemplateRef<HTMLElement>("frame"), 520, 240);
const toY = (value: number) => Number((Y_BOTTOM - Math.max(0, Math.min(1, value / maxValue)) * (Y_BOTTOM - Y_TOP)).toFixed(1));

const coords = computed(() => {
  const span = points.length > 1 ? (width.value - 18 - X_START) / (points.length - 1) : 0;
  return points.map((point, idx) => ({
    label: point.label,
    x: Number((X_START + idx * span).toFixed(1)),
    primary: toY(point.primary),
    secondary: point.secondary === undefined ? null : toY(point.secondary)
  }));
});
const toLine = (list: readonly { x: number; y: number }[]) => list.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");
const primaryLine = computed(() => toLine(coords.value.map((c) => ({ x: c.x, y: c.primary }))));
const primaryArea = computed(() =>
  coords.value.length > 0 ? `${primaryLine.value} L${coords.value[coords.value.length - 1].x} ${Y_BOTTOM} L${coords.value[0].x} ${Y_BOTTOM} Z` : ""
);
const secondaryLine = computed(() => toLine(coords.value.flatMap((c) => (c.secondary === null ? [] : [{ x: c.x, y: c.secondary }]))));

const activeIdx = computed(() => Math.min(hover.value ?? points.length - 1, points.length - 1));
const readout = computed(() => {
  const point = points[activeIdx.value];
  return point ? (point.readout ?? `${point.label} · ${point.primary}`) : "";
});
const ticks = computed(() => {
  const last = points.length - 1;
  if (last < 5) return coords.value;
  const step = Math.max(1, Math.ceil(last / 4));
  return coords.value.filter((_, i) => i === last || (i % step === 0 && i < last - step / 2));
});
</script>

<template>
  <div class="space-y-3 min-w-0">
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
      <span class="font-semibold">{{ title }}</span>
      <div class="flex flex-wrap items-center gap-4" style="color: var(--ink-2)">
        <span class="inline-flex items-center gap-1.5">
          <span class="w-3 h-0.5 inline-block" style="background-color: var(--accent)" />
          {{ primaryLegend }}
        </span>
        <span v-if="secondaryLegend" class="inline-flex items-center gap-1.5">
          <span class="w-3 h-0.5 inline-block border-t border-dashed" style="border-color: var(--ink-2)" />
          {{ secondaryLegend }}
        </span>
        <span class="font-semibold kou-tabular" style="color: var(--ink-1)">{{ readout }}</span>
      </div>
    </div>
    <div ref="frame" class="w-full overflow-x-auto">
      <svg :width="width" height="154" :viewBox="`0 0 ${width} 154`" role="img" :aria-label="title" class="block">
        <line x1="28" :y1="Y_TOP" :x2="width - 12" :y2="Y_TOP" stroke="var(--rule)" />
        <line x1="28" :y1="toY(thresholdValue)" :x2="width - 12" :y2="toY(thresholdValue)" stroke="var(--rule-strong)" stroke-dasharray="2 3" />
        <line x1="28" :y1="Y_BOTTOM" :x2="width - 12" :y2="Y_BOTTOM" stroke="var(--rule-strong)" />
        <text x="0" :y="Y_TOP + 4" class="kou-tabular" style="fill: var(--ink-3); font-size: 12px">{{ maxValue }}</text>
        <text x="6" :y="toY(thresholdValue) + 4" class="kou-tabular" style="fill: var(--ink-2); font-size: 12px">{{ thresholdValue }}</text>
        <text x="12" :y="Y_BOTTOM + 4" class="kou-tabular" style="fill: var(--ink-3); font-size: 12px">0</text>
        <path :d="primaryArea" fill="var(--accent)" opacity="0.09" />
        <path :d="primaryLine" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" />
        <path :d="secondaryLine" fill="none" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="3 3" />
        <circle
          v-for="(c, idx) in coords"
          :key="c.label"
          :cx="c.x"
          :cy="c.primary"
          :r="idx === activeIdx ? 4.4 : 3.3"
          style="fill: var(--vp-bg); stroke: var(--accent); stroke-width: 2; cursor: pointer"
          @mouseenter="hover = idx"
        />
        <text v-for="c in ticks" :key="c.label" :x="c.x" y="149" text-anchor="middle" class="kou-tabular" style="fill: var(--ink-3); font-size: 12px">{{ c.label }}</text>
      </svg>
    </div>
  </div>
</template>
