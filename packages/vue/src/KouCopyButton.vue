<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { useKouLocale } from "./locale.js";

const { text } = defineProps<{
  /** What goes to the clipboard */
  text: string;
  /** "Copy" by default */
  label?: string;
}>();
const { t } = useKouLocale();
const done = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

async function copy() {
  await navigator.clipboard.writeText(text);
  done.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => (done.value = false), 1500);
}
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <button type="button" class="kou-quiet-button kou-hit" @click="copy"><span aria-live="polite">{{ done ? t("copied") : label ?? t("copy") }}</span></button>
</template>
