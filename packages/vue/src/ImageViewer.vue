<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useKouLocale } from "./locale.js";
import type { KouPicture } from "./types.js";

const { pictures, first } = defineProps<{ pictures: readonly KouPicture[]; first: number }>();
const emit = defineEmits<{ close: [] }>();
const { t } = useKouLocale();
const dialog = useTemplateRef("dialog");
const start = () => ({ zoom: 1, turn: 0, x: 0, y: 0 });
const index = ref(first);
const view = ref(start());
const picture = computed(() => pictures[index.value]);
let drag: { x: number; y: number } | null = null;

onMounted(() => dialog.value?.showModal());

function go(step: number) {
  index.value = (index.value + step + pictures.length) % pictures.length;
  view.value = start();
}
function zoom(factor: number) {
  const next = Math.min(8, Math.max(0.5, view.value.zoom * factor));
  view.value = { ...view.value, zoom: next, ...(next <= 1 ? { x: 0, y: 0 } : {}) };
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === "ArrowLeft" && pictures.length > 1) go(-1);
  else if (e.key === "ArrowRight" && pictures.length > 1) go(1);
  else if (e.key === "+" || e.key === "=") zoom(1.5);
  else if (e.key === "-") zoom(1 / 1.5);
  else return;
  e.preventDefault();
}
function onDown(e: PointerEvent) {
  if (view.value.zoom <= 1) return;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY };
}
function onMove(e: PointerEvent) {
  if (!drag) return;
  view.value = { ...view.value, x: view.value.x + e.clientX - drag.x, y: view.value.y + e.clientY - drag.y };
  drag = { x: e.clientX, y: e.clientY };
}
const buttons = computed(() => [
  ...(pictures.length > 1
    ? [
        { label: t("previous"), path: "M11 4L6 9l5 5", run: () => go(-1), off: false },
        { label: "", path: "", run: () => {}, off: false },
        { label: t("next"), path: "M7 4l5 5-5 5", run: () => go(1), off: false }
      ]
    : []),
  { label: t("zoomOut"), path: "M4 9h10", run: () => zoom(1 / 1.5), off: view.value.zoom <= 0.5 },
  { label: t("zoomIn"), path: "M4 9h10M9 4v10", run: () => zoom(1.5), off: view.value.zoom >= 8 },
  { label: t("rotate"), path: "M14 9a5 5 0 11-1.6-3.7M14 3v3h-3", run: () => (view.value = { ...view.value, turn: view.value.turn + 90 }), off: false },
  { label: t("close"), path: "M5 5l8 8M13 5l-8 8", run: () => emit("close"), off: false }
]);
</script>

<template>
  <dialog ref="dialog" :aria-label="picture.alt || t('viewImage')" class="kou-viewer" @keydown="onKeydown" @close="emit('close')" @click.stop @click.self="emit('close')">
    <div class="kou-viewer-stage" @click.self="emit('close')">
      <img
        :key="picture.src"
        :src="picture.src"
        :alt="picture.alt"
        draggable="false"
        :data-zoomed="view.zoom > 1 || undefined"
        :style="{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom}) rotate(${view.turn}deg)` }"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="drag = null"
        @pointercancel="drag = null"
      />
    </div>
    <div class="kou-viewer-bar">
      <template v-for="(button, idx) in buttons" :key="idx">
        <button v-if="button.label" type="button" :aria-label="button.label" :title="button.label" :disabled="button.off" class="kou-viewer-button" @click="button.run">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="button.path" /></svg>
        </button>
        <span v-else class="kou-tabular px-1">{{ index + 1 }} / {{ pictures.length }}</span>
      </template>
    </div>
  </dialog>
</template>
