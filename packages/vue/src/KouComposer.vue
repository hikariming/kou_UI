<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";
import { useKouLocale } from "./locale.js";
import type { KouDraft } from "./types.js";

const { t } = useKouLocale();
const { busy = false, placeholder, attach = true, maxFiles = 10, compact = false } = defineProps<{
  /** An answer is on its way: typing stays possible, sending does not */
  busy?: boolean;
  /** Also the name for screen readers */
  placeholder?: string;
  /** Set to false when files are not supported */
  attach?: boolean;
  /** Limits the file dialog, like the accept attribute. Check dropped and pasted files yourself. */
  accept?: string;
  maxFiles?: number;
  /** One line, for a page where chatting is not the main thing */
  compact?: boolean;
  /** Listen to @stop to show a stop button while busy */
  onStop?: () => void;
}>();
/** Extra controls next to the attach button go in the default slot */
defineSlots<{ default?: () => unknown }>();
const emit = defineEmits<{ send: [draft: KouDraft] }>();
const text = ref("");
const files = ref<readonly File[]>([]);
const over = ref(false);
const area = useTemplateRef("area");
const picker = useTemplateRef("picker");
const label = computed(() => placeholder ?? t("chatPlaceholder"));
const empty = computed(() => !text.value.trim() && files.value.length === 0);

watch(text, async () => {
  await nextTick();
  if (!area.value) return;
  area.value.style.height = "auto";
  area.value.style.height = `${area.value.scrollHeight}px`;
});

function add(list: Iterable<File> | null | undefined) {
  if (list) files.value = [...files.value, ...list].slice(0, maxFiles);
}
function send() {
  if (busy || empty.value) return;
  emit("send", { text: text.value.trim(), files: files.value });
  text.value = "";
  files.value = [];
}
function onKeydown(e: KeyboardEvent) {
  // While an input method is open, Enter picks a word. Safari only tells by code 229.
  if (e.key !== "Enter" || e.shiftKey || e.isComposing || e.keyCode === 229) return;
  e.preventDefault();
  send();
}
function onPaste(e: ClipboardEvent) {
  if (!attach || !e.clipboardData?.files.length) return;
  e.preventDefault();
  add(e.clipboardData.files);
}
function onDragover(e: DragEvent) {
  if (!attach) return;
  e.preventDefault();
  over.value = true;
}
function onDragleave(e: DragEvent) {
  if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) over.value = false;
}
function onDrop(e: DragEvent) {
  if (!attach) return;
  e.preventDefault();
  over.value = false;
  add(e.dataTransfer?.files);
}
function onPick(e: Event) {
  const input = e.target as HTMLInputElement;
  add(input.files);
  input.value = "";
}
</script>

<template>
  <form
    class="kou-composer"
    :data-over="over || undefined"
    :data-compact="compact || undefined"
    @submit.prevent="send"
    @dragover="onDragover"
    @dragleave="onDragleave"
    @drop="onDrop"
  >
    <ul v-if="files.length" class="kou-composer-files">
      <li v-for="(file, idx) in files" :key="idx" class="kou-chip inline-flex items-center gap-1.5 px-2 py-0.5 text-xs">
        <span class="max-w-52 truncate">{{ file.name }}</span>
        <button type="button" :aria-label="t('removeFile', { name: file.name })" class="kou-hit cursor-pointer" @click="files = files.filter((_, n) => n !== idx)">×</button>
      </li>
    </ul>
    <textarea ref="area" v-model="text" rows="1" :aria-label="label" :placeholder="label" @paste="onPaste" @keydown="onKeydown" />
    <div class="kou-composer-tools">
      <template v-if="attach">
        <button type="button" :aria-label="t('addFiles')" :title="t('addFiles')" class="kou-btn-ghost kou-touch kou-composer-button" @click="picker?.click()">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 7.5l-5.6 5.6a3.2 3.2 0 01-4.5-4.5l5.9-5.9a2.1 2.1 0 013 3l-5.8 5.8a1 1 0 01-1.5-1.4l5.2-5.2" /></svg>
        </button>
        <input ref="picker" type="file" multiple hidden :accept="accept" @change="onPick" />
      </template>
      <slot />
      <button v-if="busy && onStop" type="button" :aria-label="t('stop')" :title="t('stop')" class="kou-btn-secondary kou-touch kou-composer-button kou-composer-send" @click="onStop()">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="4.5" y="4.5" width="7" height="7" rx="1" fill="currentColor" /></svg>
      </button>
      <button v-else type="submit" :aria-label="t('send')" :title="t('send')" :disabled="busy || empty" class="kou-btn-primary kou-touch kou-composer-button kou-composer-send">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M3.8 7.2L8 3l4.2 4.2" /></svg>
      </button>
    </div>
  </form>
</template>
