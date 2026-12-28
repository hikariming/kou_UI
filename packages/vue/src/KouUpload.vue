<script setup lang="ts">
import { ref } from "vue";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { title, multiple = false } = defineProps<{ title?: string; hint?: string; accept?: string; multiple?: boolean }>();
/** Uploading the files is up to you */
const emit = defineEmits<{ files: [files: readonly File[]] }>();
const over = ref(false);

function send(list: FileList | null | undefined) {
  if (list && list.length > 0) emit("files", multiple ? [...list] : [list[0]]);
}
function onDrop(e: DragEvent) {
  over.value = false;
  send(e.dataTransfer?.files);
}
function onChange(e: Event) {
  const input = e.target as HTMLInputElement;
  send(input.files);
  input.value = "";
}
</script>

<template>
  <label
    class="block px-6 py-8 text-center text-[13px] cursor-pointer focus-within:outline-2"
    :style="{
      border: `1px dashed ${over ? 'var(--accent)' : 'var(--rule-strong)'}`,
      borderRadius: 'var(--panel-radius)',
      backgroundColor: over ? 'var(--accent-soft)' : 'var(--vp-well)',
      outlineColor: 'var(--accent)'
    }"
    @dragover.prevent="over = true"
    @dragleave="over = false"
    @drop.prevent="onDrop"
  >
    <input type="file" class="sr-only" :accept="accept" :multiple="multiple" @change="onChange" />
    <span class="block font-medium">{{ title ?? t("uploadTitle") }}</span>
    <span v-if="hint" style="color: var(--ink-3)">{{ hint }}</span>
  </label>
</template>
