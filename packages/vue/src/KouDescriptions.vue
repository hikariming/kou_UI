<script setup lang="ts">
import { KouContent } from "./content.js";
import type { KouDescriptionItem } from "./types.js";

const { columns = 3 } = defineProps<{ items: readonly KouDescriptionItem[]; columns?: 1 | 2 | 3 }>();
defineSlots<{ default?: (props: { item: KouDescriptionItem }) => unknown }>();

const COLUMNS = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
} as const;
</script>

<template>
  <dl class="grid gap-x-8 gap-y-4 text-[13px]" :class="COLUMNS[columns]">
    <div v-for="item in items" :key="item.label" class="flex gap-3 min-w-0">
      <dt class="shrink-0 min-w-[5em]" style="color: var(--ink-2)">{{ item.label }}</dt>
      <dd class="min-w-0 kou-tabular"><slot :item="item"><KouContent :value="item.value" /></slot></dd>
    </div>
  </dl>
</template>
