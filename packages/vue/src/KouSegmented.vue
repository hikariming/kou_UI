<script setup lang="ts" generic="T extends string">
import type { KouSegmentOption } from "./types.js";

defineProps<{ options: readonly KouSegmentOption<T>[] }>();
const model = defineModel<T>({ required: true });
</script>

<template>
  <div
    class="kou-segment inline-flex overflow-hidden p-0.5 gap-0.5"
    style="border: 1px solid var(--rule-strong); border-radius: var(--ctrl-radius); background-color: var(--vp-well)"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="option.value === model"
      class="px-3 py-1 text-[13px] cursor-pointer transition-colors"
      :class="option.value === model ? 'font-semibold' : 'font-normal'"
      :style="{
        borderRadius: 'var(--chip-radius)',
        backgroundColor: option.value === model ? 'var(--vp-bg)' : 'transparent',
        color: option.value === model ? 'var(--ink-1)' : 'var(--ink-2)',
        boxShadow: option.value === model ? '0 1px 2px rgba(0,0,0,0.08)' : 'none'
      }"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
