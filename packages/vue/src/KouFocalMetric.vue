<script setup lang="ts">
import type { KouSpecItem } from "./types.js";

const { verdictTone = "alert" } = defineProps<{
  caption: string;
  value: string | number;
  verdict: string;
  verdictTone?: "alert" | "neutral";
  /** Or use the default slot */
  summary?: string;
  specs: readonly KouSpecItem[];
}>();
</script>

<template>
  <section class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-7" style="border-bottom: 1px solid var(--rule)">
    <div class="lg:col-span-7 space-y-3">
      <div class="text-xs font-medium" style="color: var(--ink-2)">{{ caption }}</div>
      <div class="flex flex-wrap items-baseline gap-4">
        <span class="font-semibold kou-tabular leading-none" style="font-size: 56px; letter-spacing: -0.045em">{{ value }}</span>
        <span class="text-sm font-medium" :style="{ color: verdictTone === 'alert' ? 'var(--mark-alert)' : 'var(--ink-2)' }">{{ verdict }}</span>
      </div>
      <div class="text-xs sm:text-sm leading-relaxed max-w-xl" style="color: var(--ink-2)"><slot>{{ summary }}</slot></div>
    </div>
    <div class="lg:col-span-5 text-xs" style="border-top: 1px solid var(--rule); border-bottom: 1px solid var(--rule)">
      <div
        v-for="(item, idx) in specs"
        :key="item.label"
        class="py-2.5 flex items-center justify-between gap-3"
        :style="{ borderBottom: idx < specs.length - 1 ? '1px solid var(--rule)' : 'none' }"
      >
        <span style="color: var(--ink-2)">{{ item.label }}</span>
        <span class="font-semibold kou-tabular text-right">
          {{ item.value }}
          <span v-if="item.note" class="font-normal" style="color: var(--ink-3)">（{{ item.note }}）</span>
        </span>
      </div>
    </div>
  </section>
</template>
