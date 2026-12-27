<script setup lang="ts">
import { computed } from "vue";

const { value, size = 180 } = defineProps<{
  label: string;
  /** Percentage in [0, 100] */
  value: number;
  size?: number;
}>();
const ARC = "M22 100A78 78 0 0 1 178 100";
const LENGTH = Math.PI * 78;
const percent = computed(() => Math.max(0, Math.min(100, value)));
</script>

<template>
  <div role="img" :aria-label="`${label} ${percent}%`" class="relative mx-auto" :style="{ width: `${size}px`, maxWidth: '100%' }">
    <svg viewBox="0 0 200 112" class="block w-full" fill="none" stroke-width="14" stroke-linecap="round">
      <path :d="ARC" stroke="var(--h1)" />
      <path v-if="percent > 0" :d="ARC" stroke="var(--accent)" :stroke-dasharray="`${(percent / 100) * LENGTH} ${LENGTH * 2}`" />
    </svg>
    <div class="absolute inset-x-0 bottom-0 text-center">
      <div class="text-2xl font-semibold leading-tight kou-tabular">{{ percent }}%</div>
      <div class="text-xs" style="color: var(--ink-2)">{{ label }}</div>
    </div>
  </div>
</template>
