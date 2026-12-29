<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";
import FileTag from "./FileTag.vue";
import KouSelect from "./KouSelect.vue";
import { useKouLocale } from "./locale.js";
import type { KouComposerPicker, KouDraft } from "./types.js";

const { t } = useKouLocale();
const { busy = false, placeholder, attach = true, maxFiles = 10, compact = false, pickers = [] } = defineProps<{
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
  /** Models, thinking effort and other choices before the send button */
  pickers?: readonly KouComposerPicker[];
  /** Listen to @stop to show a stop button while busy */
  onStop?: () => void;
}>();
defineSlots<{
  /** Above the text, inside the box, such as a quote or the open record */
  header?: () => unknown;
  /** Extra controls next to the attach button */
  default?: () => unknown;
  /** Extra controls right before the send button */
  actions?: () => unknown;
  /** Below the box, such as a note about mistakes */
  footer?: () => unknown;
}>();
const emit = defineEmits<{ send: [draft: KouDraft]; pick: [id: string, value: string] }>();
/** v-model:text, when you need to set the text, for example from a template */
const text = defineModel<string>("text", { default: "" });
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
  <div>
    <form
      class="kou-composer"
      :data-over="over || undefined"
      :data-compact="compact || undefined"
      @submit.prevent="send"
      @dragover="onDragover"
      @dragleave="onDragleave"
      @drop="onDrop"
    >
      <div v-if="$slots.header" class="kou-composer-header"><slot name="header" /></div>
      <ul v-if="files.length" class="kou-composer-files">
        <FileTag v-for="(file, idx) in files" :key="`${file.name}-${file.lastModified}-${idx}`" :file="file" @remove="files = files.filter((_, n) => n !== idx)" />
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
        <span class="kou-composer-gap" />
        <KouSelect v-for="picker in pickers" :key="picker.id" quiet :aria-label="picker.label" :title="picker.label" :options="picker.options" :model-value="picker.value" class="kou-composer-picker" @update:model-value="emit('pick', picker.id, $event)" />
        <slot name="actions" />
        <button v-if="busy && onStop" type="button" :aria-label="t('stop')" :title="t('stop')" class="kou-btn-secondary kou-touch kou-composer-button kou-composer-send" @click="onStop()">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="4.5" y="4.5" width="7" height="7" rx="1" fill="currentColor" /></svg>
        </button>
        <button v-else type="submit" :aria-label="t('send')" :title="t('send')" :disabled="busy || empty" class="kou-btn-primary kou-touch kou-composer-button kou-composer-send">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M3.8 7.2L8 3l4.2 4.2" /></svg>
        </button>
      </div>
    </form>
    <div v-if="$slots.footer" class="kou-composer-footer"><slot name="footer" /></div>
  </div>
</template>
