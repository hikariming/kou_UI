<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";
import PlotLegend from "./PlotLegend.vue";
import PlotMark from "./PlotMark.vue";
import { PLOT_BOTTOM, PLOT_TOP, colorsFor, niceTicks, useWidth, type PlotGeometry } from "./plot.js";
import type { KouPlotProps } from "./types.js";
import { useKouLocale } from "./locale.js";

const i18n = useKouLocale();
interface Props extends KouPlotProps {
  max: number;
  /** Bars need half a slot of room at both ends */
  banded?: boolean;
}
const { labels, series, height = 280, format: customFormat, palette = "shades", max, banded = false } = defineProps<Props>();
defineSlots<{ default: (geometry: PlotGeometry) => unknown }>();
const format = (value: number) => (customFormat ?? i18n.formatNumber)(value);

const width = useWidth(useTemplateRef<HTMLElement>("frame"), 600);
const hover = ref<number | null>(null);
const colors = computed(() => colorsFor(palette, series.length));
const ticks = computed(() => niceTicks(max));
const left = computed(() => 14 + Math.max(...ticks.value.map((tick) => format(tick).length)) * 7.4);
const innerWidth = computed(() => width.value - left.value - (banded ? 0 : 12));
const slot = computed(() => innerWidth.value / Math.max(1, banded ? labels.length : labels.length - 1));
const toX = (idx: number) => left.value + slot.value * (banded ? idx + 0.5 : idx);
const toY = (value: number) => PLOT_TOP + (1 - value / ticks.value[ticks.value.length - 1]) * (height - PLOT_TOP - PLOT_BOTTOM);
const every = computed(() => {
  const labelWidth = Math.max(56, ...labels.map((label) => label.length * 12 + 20));
  return Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor(innerWidth.value / labelWidth))));
});
function anchor(idx: number) {
  if (banded) return "middle";
  return idx === 0 ? "start" : idx === labels.length - 1 ? "end" : "middle";
}

function onMove(e: PointerEvent) {
  const x = e.clientX - (e.currentTarget as HTMLElement).getBoundingClientRect().left - left.value;
  const idx = banded ? Math.floor(x / slot.value) : Math.round(x / slot.value);
  hover.value = idx >= 0 && idx < labels.length ? idx : null;
}
const tip = useTemplateRef<HTMLElement>("tip");
const tipWidth = ref(140);
watch(hover, async () => {
  await nextTick();
  if (tip.value) tipWidth.value = tip.value.offsetWidth;
});
// The tooltip follows the pointer and stays inside the chart
const tipLeft = computed(() => {
  const x = toX(hover.value ?? 0);
  return Math.max(0, x + 14 + tipWidth.value > width.value ? x - 14 - tipWidth.value : x + 14);
});
</script>

<template>
  <div>
    <PlotLegend :series="series" :colors="colors" :line="!banded" />
    <div ref="frame" role="img" :aria-label="title" class="relative w-full" @pointerleave="hover = null" @pointermove="onMove">
      <svg :width="width" :height="height" class="block">
        <g v-for="tick in ticks" :key="tick">
          <line :x1="left" :x2="width" :y1="Math.round(toY(tick)) + 0.5" :y2="Math.round(toY(tick)) + 0.5" :stroke="tick === 0 ? 'var(--rule-strong)' : 'var(--rule)'" />
          <text :x="left - 10" :y="toY(tick) + 4" text-anchor="end" class="kou-tabular" style="fill: var(--ink-3); font-size: 12px">{{ format(tick) }}</text>
        </g>
        <template v-for="(label, idx) in labels" :key="idx">
          <text v-if="idx % every === 0" :x="toX(idx)" :y="height - 6" :text-anchor="anchor(idx)" style="fill: var(--ink-3); font-size: 12px">{{ label }}</text>
        </template>
        <slot :to-x="toX" :to-y="toY" :slot="slot" :hover="hover" :left="left" />
      </svg>
      <div
        v-if="hover !== null"
        ref="tip"
        class="kou-popover kou-tooltip absolute top-1 left-0 z-10 px-3 py-2.5 text-xs whitespace-nowrap pointer-events-none"
        :style="{ transform: `translateX(${tipLeft}px)` }"
      >
        <div class="pb-1.5" style="color: var(--ink-3)">{{ labels[hover] }}</div>
        <div v-for="(item, idx) in series" :key="item.name" class="py-0.5 flex items-center gap-2">
          <PlotMark :color="colors[idx]" :line="!banded" :dashed="item.dashed" />
          <span style="color: var(--ink-2)">{{ item.name }}</span>
          <span class="ml-auto pl-4 font-semibold kou-tabular">{{ format(item.values[hover]) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
