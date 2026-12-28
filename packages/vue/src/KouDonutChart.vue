<script setup lang="ts">
import { computed, ref } from "vue";
import { colorsFor } from "./plot.js";
import type { KouPlotPalette, KouShare } from "./types.js";
import { useKouLocale } from "./locale.js";

const i18n = useKouLocale();
const { t } = i18n;
const { data, centerLabel, palette = "shades", format: customFormat } = defineProps<{
  title: string;
  /** At most five parts */
  data: readonly KouShare[];
  centerLabel?: string;
  palette?: KouPlotPalette;
  format?: (value: number) => string;
}>();
const format = (value: number) => (customFormat ?? i18n.formatNumber)(value);

const RADIUS = 68;
const LENGTH = 2 * Math.PI * RADIUS;
const active = ref<number | null>(null);
const colors = computed(() => colorsFor(palette, data.length));
const total = computed(() => data.reduce((sum, item) => sum + item.value, 0) || 1);
const arcs = computed(() => {
  let start = 0;
  return data.map((item) => {
    const length = (item.value / total.value) * LENGTH;
    const arc = { label: item.label, start, length };
    start += length;
    return arc;
  });
});
const shown = computed(() => (active.value === null ? { label: centerLabel ?? t("total"), value: total.value } : data[active.value]));
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
    <div class="relative w-[176px] h-[176px] shrink-0" role="img" :aria-label="title">
      <svg width="176" height="176" viewBox="0 0 176 176">
        <g transform="rotate(-90 88 88)" fill="none" stroke-width="22">
          <circle
            v-for="(arc, idx) in arcs"
            :key="arc.label"
            cx="88"
            cy="88"
            :r="RADIUS"
            :stroke="colors[idx]"
            :stroke-dasharray="`${Math.max(0, arc.length - 2)} ${LENGTH}`"
            :stroke-dashoffset="-arc.start"
            :opacity="active === null || active === idx ? 1 : 0.4"
            @pointerenter="active = idx"
            @pointerleave="active = null"
          />
        </g>
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span class="text-xs" style="color: var(--ink-2)">{{ shown.label }}</span>
        <span class="text-xl font-semibold kou-tabular">{{ format(shown.value) }}</span>
      </div>
    </div>
    <ul class="flex-1 min-w-[180px] list-none space-y-2.5 text-[13px]">
      <li v-for="(item, idx) in data" :key="item.label" class="flex items-center gap-2" @pointerenter="active = idx" @pointerleave="active = null">
        <span class="w-2.5 h-2.5 rounded-sm" :style="{ backgroundColor: colors[idx] }" />
        <span class="flex-1 truncate">{{ item.label }}</span>
        <span class="kou-tabular" style="color: var(--ink-2)">{{ ((item.value / total) * 100).toFixed(1) }}%</span>
        <span class="w-16 text-right kou-tabular">{{ format(item.value) }}</span>
      </li>
    </ul>
  </div>
</template>
