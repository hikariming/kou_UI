<script setup lang="ts">
import { computed, useTemplateRef } from "vue";
import { smoothPath, useWidth } from "./plot.js";

const { values, type = "area", height = 48 } = defineProps<{
  title: string;
  values: readonly number[];
  type?: "area" | "bar";
  height?: number;
}>();
const width = useWidth(useTemplateRef<HTMLElement>("frame"), 200);
const max = computed(() => Math.max(1, ...values));
const slot = computed(() => width.value / Math.max(1, values.length));
const toY = (value: number) => height - 2 - (value / max.value) * (height - 6);
const path = computed(() => smoothPath(values.map((value, i) => ({ x: (i / Math.max(1, values.length - 1)) * width.value, y: toY(value) }))));
</script>

<template>
  <div ref="frame" role="img" :aria-label="title" class="w-full overflow-hidden">
    <svg :width="width" :height="height" class="block">
      <template v-if="type === 'bar'">
        <rect v-for="(value, i) in values" :key="i" :x="i * slot + 1" :y="toY(value)" :width="Math.max(1, slot * 0.66)" :height="height - toY(value)" rx="1.5" fill="var(--accent)" />
      </template>
      <template v-else-if="path">
        <path :d="`${path} L${width} ${height} L0 ${height} Z`" fill="var(--accent)" opacity="0.18" />
        <path :d="path" fill="none" stroke="var(--accent)" stroke-width="2" />
      </template>
    </svg>
  </div>
</template>
