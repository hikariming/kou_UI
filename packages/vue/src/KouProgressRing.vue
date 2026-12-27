<script setup lang="ts">
import { computed } from "vue";

const { value, size = 15, strokeWidth = 1.8, alertThreshold = 35, tone = "viewport" } = defineProps<{
  /** Percentage in [0, 100] */
  value: number;
  size?: number;
  strokeWidth?: number;
  /** Below this the ring turns red */
  alertThreshold?: number;
  tone?: "viewport" | "sidebar";
}>();

const percent = computed(() => Math.max(0, Math.min(100, value)));
const radius = computed(() => (size - strokeWidth * 2) / 2);
const length = computed(() => 2 * Math.PI * radius.value);
const stroke = computed(() =>
  tone === "sidebar" ? "var(--sh-fg)" : percent.value < alertThreshold ? "var(--mark-alert)" : "var(--ink-1)"
);
</script>

<template>
  <svg role="img" :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" class="shrink-0 -rotate-90" :aria-label="`${percent}%`">
    <circle :cx="size / 2" :cy="size / 2" :r="radius" fill="none" :stroke-width="strokeWidth" :style="{ stroke: tone === 'sidebar' ? 'var(--sh-line)' : 'var(--rule-strong)' }" />
    <circle
      :cx="size / 2"
      :cy="size / 2"
      :r="radius"
      fill="none"
      :stroke-width="strokeWidth"
      :stroke-dasharray="length.toFixed(2)"
      :stroke-dashoffset="(length * (1 - percent / 100)).toFixed(2)"
      stroke-linecap="round"
      :style="{ stroke }"
    />
  </svg>
</template>
