<script setup lang="ts">
const { min = 0, max = 100, step = 1 } = defineProps<{ label: string; min?: number; max?: number; step?: number }>();
const model = defineModel<number>({ required: true });
</script>

<template>
  <div class="flex items-center gap-3 text-[13px]">
    <input v-model.number="model" type="range" :aria-label="label" :min="min" :max="max" :step="step" class="kou-range flex-1 min-w-0 cursor-pointer" style="accent-color: var(--accent)" />
    <span class="w-9 text-right kou-tabular">{{ model }}</span>
  </div>
</template>
