<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import { useKouLocale } from "./locale.js";
import type { KouToastOptions } from "./types.js";

const { item } = defineProps<{ item: KouToastOptions }>();
const emit = defineEmits<{ close: [] }>();
const { t } = useKouLocale();
const MARKS = { info: "M8 7.5v4M8 4.8v.1", success: "M5 8.2l2.1 2.1L11 6.2", error: "M8 4.5v4M8 11.2v.1" };
const duration = item.duration ?? (item.tone === "error" ? 0 : 4000);
let timer: ReturnType<typeof setTimeout> | undefined;

const hold = () => clearTimeout(timer);
function start() {
  hold();
  if (duration > 0) timer = setTimeout(() => emit("close"), duration);
}
function act() {
  emit("close");
  item.action?.onClick();
}
onMounted(start);
onBeforeUnmount(hold);
</script>

<template>
  <div :role="item.tone === 'error' ? 'alert' : 'status'" :data-tone="item.tone ?? 'info'" class="kou-toast" @pointerenter="hold" @pointerleave="start" @focusin="hold" @focusout="start">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" class="kou-toast-mark">
      <circle cx="8" cy="8" r="7" fill="currentColor" />
      <path :d="MARKS[item.tone ?? 'info']" stroke="var(--vp-raised)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <div class="flex-1 min-w-0">
      <div class="font-medium">{{ item.title }}</div>
      <div v-if="item.text" style="color: var(--ink-2)">{{ item.text }}</div>
    </div>
    <button v-if="item.action" type="button" class="kou-toast-action kou-hit" @click="act">{{ item.action.label }}</button>
    <button type="button" :aria-label="t('close')" class="kou-toast-close kou-hit" @click="emit('close')">×</button>
  </div>
</template>
