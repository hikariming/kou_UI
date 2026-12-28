<script setup lang="ts" generic="T extends string">
import type { KouTabItem } from "./types.js";

defineProps<{ items: readonly KouTabItem<T>[] }>();
const model = defineModel<T>({ required: true });
</script>

<template>
  <div role="group" class="flex gap-6 overflow-x-auto text-[13px]" style="border-bottom: 1px solid var(--rule)">
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      :aria-pressed="item.value === model"
      class="kou-tab py-2.5 whitespace-nowrap cursor-pointer"
      :class="{ 'font-semibold': item.value === model }"
      :style="{
        color: item.value === model ? 'var(--ink-1)' : 'var(--ink-2)',
        boxShadow: item.value === model ? 'inset 0 -2px 0 var(--accent)' : 'none'
      }"
      @click="model = item.value"
    >
      {{ item.label }}
      <span v-if="item.count !== undefined" class="pl-0.5 font-normal kou-tabular" style="color: var(--ink-3)">{{ item.count }}</span>
    </button>
  </div>
</template>
