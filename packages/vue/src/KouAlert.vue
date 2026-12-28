<script setup lang="ts">
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { tone = "info" } = defineProps<{
  tone?: "info" | "error";
  title: string;
  /** Listen to @close to show the close button */
  onClose?: () => void;
}>();
</script>

<template>
  <div
    :role="tone === 'error' ? 'alert' : 'note'"
    class="px-4 py-3 flex items-start gap-3 text-[13px]"
    :style="{
      color: 'var(--ink-1)',
      backgroundColor: tone === 'error' ? 'var(--vp-bg)' : 'var(--accent-soft)',
      border: `1px solid ${tone === 'error' ? 'var(--mark-alert)' : 'var(--accent)'}`,
      borderRadius: 'var(--ctrl-radius)'
    }"
  >
    <span
      aria-hidden="true"
      class="mt-0.5 w-4 h-4 shrink-0 rounded-full flex items-center justify-center text-xs font-bold leading-none"
      :style="{
        backgroundColor: tone === 'error' ? 'var(--mark-alert)' : 'var(--accent)',
        color: tone === 'error' ? 'var(--vp-bg)' : 'var(--accent-fg)'
      }"
      >{{ tone === "error" ? "!" : "i" }}</span
    >
    <div class="flex-1 min-w-0">
      <div class="font-medium">{{ title }}</div>
      <div v-if="$slots.default" style="color: var(--ink-2)"><slot /></div>
    </div>
    <button v-if="onClose" type="button" :aria-label="t('close')" class="kou-hit px-1 cursor-pointer" @click="onClose()">×</button>
  </div>
</template>
