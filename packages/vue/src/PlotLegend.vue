<script setup lang="ts">
import PlotMark from "./PlotMark.vue";
import type { KouPlotSeries } from "./types.js";

defineProps<{ series: readonly KouPlotSeries[]; colors: readonly string[]; line?: boolean }>();
</script>

<template>
  <div v-if="series.length > 1" class="pb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs" style="color: var(--ink-2)">
    <span v-for="(item, idx) in series" :key="item.name" class="inline-flex items-center gap-1.5">
      <PlotMark :color="colors[idx]" :line="line" :dashed="item.dashed" />
      {{ item.name }}
    </span>
  </div>
</template>
