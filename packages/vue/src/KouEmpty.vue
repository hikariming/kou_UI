<script setup lang="ts">
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
defineProps<{
  title?: string;
  /** What to do next */
  text?: string;
}>();
/** Usually one button */
defineSlots<{ default?: () => unknown }>();
</script>

<template>
  <div class="kou-empty">
    <svg width="56" height="44" viewBox="0 0 56 44" fill="none" aria-hidden="true">
      <path d="M4 38h48M10 38V8.5A2.5 2.5 0 0 1 12.5 6h31A2.5 2.5 0 0 1 46 8.5V38" stroke="var(--rule-strong)" stroke-width="1.5" stroke-linecap="round" />
      <path d="M17 15h22M17 22h22M17 29h10" stroke="var(--rule-strong)" stroke-width="1.5" stroke-linecap="round" />
      <rect x="34" y="27" width="6" height="6" rx="1.25" fill="var(--accent)" />
    </svg>
    <div class="font-medium">{{ title ?? t("noData") }}</div>
    <div v-if="text" style="color: var(--ink-2)">{{ text }}</div>
    <div v-if="$slots.default" class="pt-2"><slot /></div>
  </div>
</template>
