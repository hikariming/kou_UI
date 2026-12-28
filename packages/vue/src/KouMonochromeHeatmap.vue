<script setup lang="ts">
import { computed, ref } from "vue";
import type { KouHeatmapRow } from "./types.js";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { rows, columnPrefix = "W", caption } = defineProps<{
  title: string;
  rows: readonly KouHeatmapRow[];
  columnPrefix?: string;
  caption?: string;
}>();

const describe = (row: KouHeatmapRow, column: number) => `${row.label} · ${columnPrefix}${column + 1} · L${row.levels[column] ?? 1}`;
const hovered = ref<string | null>(null);
const readout = computed(() => hovered.value ?? (rows[0] ? describe(rows[0], rows[0].levels.length - 1) : ""));
</script>

<template>
  <div class="flex flex-col justify-between space-y-3 min-w-0">
    <div class="flex items-center justify-between gap-2 text-xs">
      <span class="font-semibold">{{ title }}</span>
      <span class="kou-tabular" style="color: var(--ink-2)">{{ readout }}</span>
    </div>
    <div class="space-y-2 py-1 overflow-x-auto">
      <div v-for="row in rows" :key="row.label" class="flex items-center justify-between gap-2">
        <span class="font-mono text-xs w-24 shrink-0 truncate" style="color: var(--ink-2)">{{ row.label }}</span>
        <div class="grid gap-1.5 flex-1 min-w-[160px]" :style="{ gridTemplateColumns: `repeat(${Math.max(1, row.levels.length)}, minmax(0, 1fr))` }">
          <div
            v-for="(level, column) in row.levels"
            :key="column"
            class="kou-heat-cell h-4 cursor-pointer"
            :style="{ backgroundColor: `var(--h${level})` }"
            :title="describe(row, column)"
            @mouseenter="hovered = describe(row, column)"
          />
        </div>
      </div>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-2 text-xs" style="color: var(--ink-3)">
      <span>{{ caption ?? t("heatmapCaption") }}</span>
      <div class="flex items-center gap-1">
        <span>{{ t("heatmapLow") }}</span>
        <span v-for="level in 5" :key="level" class="w-3 h-3 inline-block" :style="{ backgroundColor: `var(--h${level})`, borderRadius: 'var(--heat-radius)' }" />
        <span>{{ t("heatmapHigh") }}</span>
      </div>
    </div>
  </div>
</template>
