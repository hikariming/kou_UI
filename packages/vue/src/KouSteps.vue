<script setup lang="ts">
import type { KouStepItem } from "./types.js";

const { direction = "vertical" } = defineProps<{
  items: readonly KouStepItem[];
  /** Index of the step in progress. Use items.length when everything is done. */
  current: number;
  direction?: "vertical" | "horizontal";
}>();
</script>

<template>
  <ol v-if="direction === 'horizontal'" class="list-none flex items-center gap-3 overflow-x-auto text-sm">
    <li v-for="(item, idx) in items" :key="item.title" :aria-current="idx === current ? 'step' : undefined" class="flex items-center gap-3" :class="{ 'flex-1': idx < items.length - 1 }">
      <span
        class="w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-[13px] font-semibold"
        :style="{
          backgroundColor: idx <= current ? 'var(--accent)' : 'var(--vp-well)',
          color: idx <= current ? 'var(--accent-fg)' : 'var(--ink-2)'
        }"
        >{{ idx < current ? "✓" : idx + 1 }}</span
      >
      <span class="whitespace-nowrap" :class="{ 'font-semibold': idx === current }" :style="{ color: idx <= current ? 'var(--ink-1)' : 'var(--ink-3)' }">{{ item.title }}</span>
      <span v-if="idx < items.length - 1" class="flex-1 min-w-6 h-px" :style="{ backgroundColor: idx < current ? 'var(--accent)' : 'var(--rule-strong)' }" />
    </li>
  </ol>
  <ol v-else class="list-none text-[13px]">
    <li v-for="(item, idx) in items" :key="item.title" :aria-current="idx === current ? 'step' : undefined" class="relative flex gap-3 pb-5">
      <span v-if="idx < items.length - 1" class="absolute left-[5px] top-4 bottom-0 w-px" :style="{ backgroundColor: idx < current ? 'var(--accent)' : 'var(--rule-strong)' }" />
      <span
        class="relative mt-[3px] w-[11px] h-[11px] shrink-0 rounded-full"
        :style="{
          backgroundColor: idx < current ? 'var(--accent)' : 'var(--vp-bg)',
          border: `${idx === current ? 3 : 1}px solid ${idx <= current ? 'var(--accent)' : 'var(--rule-strong)'}`
        }"
      />
      <span class="flex-1 flex items-baseline justify-between gap-3">
        <span :class="{ 'font-semibold': idx === current }" :style="{ color: idx <= current ? 'var(--ink-1)' : 'var(--ink-3)' }">{{ item.title }}</span>
        <span v-if="item.note" class="kou-tabular text-right" style="color: var(--ink-2)">{{ item.note }}</span>
      </span>
    </li>
  </ol>
</template>
