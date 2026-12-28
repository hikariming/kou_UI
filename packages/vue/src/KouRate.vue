<script setup lang="ts">
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { max = 5 } = defineProps<{ label: string; max?: number; readonly?: boolean }>();
const model = defineModel<number>({ required: true });
</script>

<template>
  <div role="group" :aria-label="`${label}: ${model} / ${max}`" class="inline-flex gap-1">
    <button
      v-for="star in max"
      :key="star"
      type="button"
      :aria-label="t('stars', { count: star })"
      :aria-pressed="star <= model"
      :disabled="readonly"
      class="kou-star text-xl leading-none cursor-pointer disabled:cursor-default"
      :style="{ color: star <= model ? 'var(--accent)' : 'var(--rule-strong)' }"
      @click="model = star"
    >
      ★
    </button>
  </div>
</template>
