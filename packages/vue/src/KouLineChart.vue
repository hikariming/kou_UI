<script setup lang="ts">
import { computed, useId } from "vue";
import PlotFrame from "./PlotFrame.vue";
import { PLOT_BOTTOM, PLOT_TOP, colorsFor, smoothPath, type PlotGeometry } from "./plot.js";
import type { KouPlotProps } from "./types.js";

interface Props extends KouPlotProps {
  area?: boolean;
}
const { series, height = 280, palette = "shades", area = false } = defineProps<Props>();
const id = useId();
const colors = computed(() => colorsFor(palette, series.length));
const max = computed(() => Math.max(...series.flatMap((item) => item.values)));

/** Reversed, so the first series is drawn on top */
function lines({ toX, toY, hover }: PlotGeometry) {
  return series
    .map((item, idx) => {
      const points = item.values.map((value, i) => ({ x: toX(i), y: toY(value) }));
      const last = points[points.length - 1];
      const path = smoothPath(points);
      return {
        name: item.name,
        color: colors.value[idx],
        dashed: item.dashed,
        path,
        fill: area && last && !item.dashed ? { path: `${path} L${last.x} ${toY(0)} L${points[0].x} ${toY(0)} Z`, url: `url(#${id}fill${idx})` } : null,
        dot: hover === null ? (item.dashed ? undefined : last) : points[hover]
      };
    })
    .reverse();
}
</script>

<template>
  <PlotFrame v-slot="geometry" :title="title" :labels="labels" :series="series" :height="height" :palette="palette" :format="format" :max="max">
    <defs>
      <clipPath :id="`${id}clip`"><rect class="kou-reveal" x="0" y="0" width="100%" :height="height" /></clipPath>
      <template v-if="area">
        <linearGradient v-for="(item, idx) in series" :id="`${id}fill${idx}`" :key="item.name" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" :stop-color="colors[idx]" stop-opacity="0.2" />
          <stop offset="1" :stop-color="colors[idx]" stop-opacity="0.01" />
        </linearGradient>
      </template>
    </defs>
    <line v-if="geometry.hover !== null" :x1="geometry.toX(geometry.hover)" :x2="geometry.toX(geometry.hover)" :y1="PLOT_TOP" :y2="height - PLOT_BOTTOM" stroke="var(--ink-3)" stroke-dasharray="2 3" />
    <g :clip-path="`url(#${id}clip)`">
      <g v-for="line in lines(geometry)" :key="line.name">
        <path v-if="line.fill" :d="line.fill.path" :fill="line.fill.url" />
        <path :d="line.path" fill="none" :stroke="line.color" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" :stroke-dasharray="line.dashed ? '4 4' : undefined" />
        <circle v-if="line.dot" :cx="line.dot.x" :cy="line.dot.y" r="4.5" :fill="line.color" stroke="var(--vp-bg)" stroke-width="2" />
      </g>
    </g>
  </PlotFrame>
</template>
