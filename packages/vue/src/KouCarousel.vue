<script setup lang="ts">
import { computed, onMounted, onUpdated, ref, useTemplateRef } from "vue";
import { useKouLocale } from "./locale.js";

defineProps<{
  /** Name for screen readers */
  label: string;
}>();
/** Each element in the slot is one slide */
defineSlots<{ default?: () => unknown }>();
const { t } = useKouLocale();
const track = useTemplateRef("track");
const count = ref(0);
const index = ref(0);
const current = computed(() => Math.min(index.value, count.value - 1));
const arrows = computed(() => [
  { name: t("previousPage"), path: "M11 4L6 9l5 5", to: current.value - 1 },
  { name: t("nextPage"), path: "M7 4l5 5-5 5", to: current.value + 1 }
]);

function read() {
  count.value = track.value?.childElementCount ?? 0;
}
function onScroll() {
  const el = track.value;
  if (el) index.value = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
}
function go(next: number) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  track.value?.scrollTo({ left: next * track.value.clientWidth, behavior: calm ? "auto" : "smooth" });
}
onMounted(read);
onUpdated(read);
</script>

<template>
  <div role="group" :aria-label="label" class="kou-carousel">
    <div ref="track" tabindex="0" role="group" :aria-label="label" class="kou-carousel-track" @scroll="onScroll"><slot /></div>
    <div v-if="count > 1" class="kou-carousel-bar">
      <div class="kou-carousel-marks">
        <button v-for="page in count" :key="page" type="button" :aria-label="t('page', { page })" :aria-current="page - 1 === current || undefined" @click="go(page - 1)" />
      </div>
      <span class="kou-tabular">{{ current + 1 }} / {{ count }}</span>
      <button v-for="arrow in arrows" :key="arrow.path" type="button" :aria-label="arrow.name" :title="arrow.name" :disabled="arrow.to < 0 || arrow.to >= count" class="kou-quiet-button kou-hit" @click="go(arrow.to)">
        <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="arrow.path" /></svg>
      </button>
    </div>
  </div>
</template>
