<script setup lang="ts">
import { computed } from "vue";
import PlotLegend from "./PlotLegend.vue";
import { colorsFor } from "./plot.js";
import type { KouPlotPalette, KouPlotSeries } from "./types.js";

const { labels, series, max = 100, palette = "shades" } = defineProps<{
  title: string;
  labels: readonly string[];
  /** Values in [0, max] */
  series: readonly KouPlotSeries[];
  max?: number;
  palette?: KouPlotPalette;
}>();
const colors = computed(() => colorsFor(palette, series.length));

function at(idx: number, ratio: number) {
  const angle = (idx / labels.length) * Math.PI * 2 - Math.PI / 2;
  return { x: 150 + Math.cos(angle) * 88 * ratio, y: 120 + Math.sin(angle) * 88 * ratio };
}
const ring = (ratios: readonly number[]) =>
  ratios
    .map((ratio, i) => at(i, ratio))
    .map((p) => `${p.x},${p.y}`)
    .join(" ");
const spokes = computed(() =>
  labels.map((label, i) => {
    const text = at(i, 1.17);
    return { label, end: at(i, 1), text, anchor: Math.abs(text.x - 150) < 8 ? "middle" : text.x > 150 ? "start" : "end" } as const;
  })
);
</script>

<template>
  <div>
    <PlotLegend :series="series" :colors="colors" />
    <svg viewBox="0 0 300 240" role="img" :aria-label="title" class="block w-full max-w-[380px] mx-auto">
      <polygon v-for="ratio in [0.25, 0.5, 0.75, 1]" :key="ratio" :points="ring(labels.map(() => ratio))" fill="none" stroke="var(--rule)" />
      <g v-for="spoke in spokes" :key="spoke.label">
        <line x1="150" y1="120" :x2="spoke.end.x" :y2="spoke.end.y" stroke="var(--rule)" />
        <text :x="spoke.text.x" :y="spoke.text.y + 4" :text-anchor="spoke.anchor" style="fill: var(--ink-2); font-size: 12px">{{ spoke.label }}</text>
      </g>
      <polygon
        v-for="(item, idx) in series"
        :key="item.name"
        :points="ring(item.values.map((value) => value / max))"
        :fill="colors[idx]"
        fill-opacity="0.12"
        :stroke="colors[idx]"
        stroke-width="2"
        stroke-linejoin="round"
      >
        <title>{{ `${item.name}：${labels.map((label, i) => `${label} ${item.values[i]}`).join("，")}` }}</title>
      </polygon>
    </svg>
  </div>
</template>
