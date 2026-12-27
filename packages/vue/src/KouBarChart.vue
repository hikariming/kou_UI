<script setup lang="ts">
import { computed } from "vue";
import PlotFrame from "./PlotFrame.vue";
import { PLOT_TOP, colorsFor, type PlotGeometry } from "./plot.js";
import type { KouPlotProps } from "./types.js";

interface Props extends KouPlotProps {
  stacked?: boolean;
}
const { labels, series, palette = "shades", stacked = false } = defineProps<Props>();
const colors = computed(() => colorsFor(palette, series.length));
const max = computed(() =>
  stacked
    ? Math.max(...labels.map((_, i) => series.reduce((sum, item) => sum + item.values[i], 0)))
    : Math.max(...series.flatMap((item) => item.values))
);

/** One list of bar outlines per label */
function groups({ toX, toY, slot }: PlotGeometry): readonly (readonly string[])[] {
  const lanes = stacked ? 1 : series.length;
  const barWidth = Math.max(2, Math.min(28, (slot * 0.62) / lanes - 2));
  const groupWidth = lanes * barWidth + (lanes - 1) * 2;
  return labels.map((_, i) => {
    let base = 0;
    return series.map((item, idx) => {
      const value = item.values[i];
      const bottom = toY(base);
      const top = toY(base + value);
      base += stacked ? value : 0;
      const isTop = !stacked || idx === series.length - 1;
      const h = Math.max(0, bottom - top - (stacked && idx > 0 ? 2 : 0));
      const r = isTop ? Math.min(4, barWidth / 2, h) : 0;
      const x = toX(i) - groupWidth / 2 + (stacked ? 0 : idx * (barWidth + 2));
      return `M${x} ${top + h}V${top + r}q0 ${-r} ${r} ${-r}h${barWidth - 2 * r}q${r} 0 ${r} ${r}V${top + h}Z`;
    });
  });
}
</script>

<template>
  <PlotFrame v-slot="geometry" :title="title" :labels="labels" :series="series" :height="height" :palette="palette" :format="format" :max="max" banded>
    <rect
      v-if="geometry.hover !== null"
      :x="geometry.left + geometry.slot * geometry.hover"
      :y="PLOT_TOP"
      :width="geometry.slot"
      :height="geometry.toY(0) - PLOT_TOP"
      rx="4"
      fill="var(--vp-well)"
    />
    <g v-for="(bars, i) in groups(geometry)" :key="labels[i]" class="kou-grow" :style="{ animationDelay: `${Math.min(i * 18, 260)}ms` }">
      <path v-for="(bar, idx) in bars" :key="series[idx].name" :d="bar" :fill="colors[idx]" />
    </g>
  </PlotFrame>
</template>
