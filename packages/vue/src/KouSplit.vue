<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import { useKouLocale } from "./locale.js";

const { vertical = false, defaultSize = 50, min = 20, max = 80 } = defineProps<{
  /** Stack them instead of placing them side by side. Needs a height. */
  vertical?: boolean;
  /** Where a double click puts the line, in percent */
  defaultSize?: number;
  min?: number;
  max?: number;
}>();
defineSlots<{ first?: () => unknown; second?: () => unknown }>();
/** v-model:size, the share of the first part in percent. Optional. */
const size = defineModel<number>("size");
const { t } = useKouLocale();
const dragging = ref(false);
const box = useTemplateRef("box");
const fit = (value: number) => Math.min(max, Math.max(min, value));
const share = computed(() => fit(size.value ?? defaultSize));

function set(next: number) {
  size.value = Math.round(fit(next) * 10) / 10;
}
function onDown(e: PointerEvent) {
  if (e.button !== 0 || !(e.currentTarget instanceof HTMLElement)) return;
  e.currentTarget.setPointerCapture(e.pointerId);
  dragging.value = true;
}
function onMove(e: PointerEvent) {
  if (!dragging.value || !box.value) return;
  const area = box.value.getBoundingClientRect();
  set(vertical ? ((e.clientY - area.top) / area.height) * 100 : ((e.clientX - area.left) / area.width) * 100);
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === (vertical ? "ArrowUp" : "ArrowLeft")) set(share.value - 2);
  else if (e.key === (vertical ? "ArrowDown" : "ArrowRight")) set(share.value + 2);
  else if (e.key === "Home") set(min);
  else if (e.key === "End") set(max);
  else return;
  e.preventDefault();
}
</script>

<template>
  <div ref="box" :data-vertical="vertical || undefined" :data-dragging="dragging || undefined" class="kou-split">
    <div :style="{ flexBasis: `${share}%` }"><slot name="first" /></div>
    <div
      role="separator"
      tabindex="0"
      :aria-label="t('resize')"
      :aria-orientation="vertical ? 'horizontal' : 'vertical'"
      :aria-valuenow="Math.round(share)"
      :aria-valuemin="min"
      :aria-valuemax="max"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="dragging = false"
      @pointercancel="dragging = false"
      @dblclick="set(defaultSize)"
      @keydown="onKeydown"
    />
    <div><slot name="second" /></div>
  </div>
</template>
