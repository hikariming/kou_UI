<script setup lang="ts">
import { KouContent } from "./content.js";
import type { KouTimelineItem } from "./types.js";

defineProps<{ items: readonly KouTimelineItem[] }>();
</script>

<template>
  <ol class="list-none text-[13px]">
    <li v-for="(item, idx) in items" :key="idx" class="relative flex gap-3 pb-5">
      <span v-if="idx < items.length - 1" class="absolute left-[4px] top-4 bottom-0 w-px" style="background-color: var(--rule-strong)" />
      <span class="mt-[5px] w-[9px] h-[9px] shrink-0 rounded-full" :style="{ backgroundColor: idx === 0 ? 'var(--accent)' : 'var(--rule-strong)' }" />
      <div class="flex-1 min-w-0">
        <div><KouContent :value="item.title" /></div>
        <div v-if="item.text" style="color: var(--ink-2)"><KouContent :value="item.text" /></div>
        <div v-if="item.time" class="text-xs kou-tabular" style="color: var(--ink-3)">{{ item.time }}</div>
      </div>
    </li>
  </ol>
</template>
