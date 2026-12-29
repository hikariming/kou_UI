<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from "vue";

/** A few words. Never the only place for something important: touch screens do not show it. */
defineProps<{ text: string }>();
/** One element that can have focus, such as a button */
defineSlots<{ default: () => unknown }>();

const GAP = 6;
const EDGE = 8;
const id = useId();
const open = ref(false);
const anchor = useTemplateRef("anchor");
const tip = useTemplateRef("tip");
let timer: ReturnType<typeof setTimeout> | undefined;

function hide() {
  clearTimeout(timer);
  open.value = false;
}
function onEnter(e: PointerEvent) {
  if (e.pointerType === "touch") return;
  clearTimeout(timer);
  timer = setTimeout(() => (open.value = true), 300);
}
function onFocus(e: FocusEvent) {
  if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) open.value = true;
}
function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") hide();
}
function stopListening() {
  document.removeEventListener("keydown", onKey);
  window.removeEventListener("scroll", hide, true);
}
onMounted(() => anchor.value?.firstElementChild?.setAttribute("aria-describedby", id));
watch(open, (on) => {
  const el = tip.value;
  if (!el || !anchor.value || typeof el.showPopover !== "function") return;
  if (!on) {
    stopListening();
    el.hidePopover();
    return;
  }
  el.showPopover();
  const box = anchor.value.getBoundingClientRect();
  const left = box.left + (box.width - el.offsetWidth) / 2;
  const top = box.top - GAP - el.offsetHeight;
  el.style.left = `${Math.max(EDGE, Math.min(left, window.innerWidth - el.offsetWidth - EDGE))}px`;
  el.style.top = `${top < EDGE ? box.bottom + GAP : top}px`;
  document.addEventListener("keydown", onKey);
  window.addEventListener("scroll", hide, true);
}, { flush: "post" });
onBeforeUnmount(() => {
  clearTimeout(timer);
  stopListening();
});
</script>

<template>
  <span ref="anchor" class="inline-flex" @pointerenter="onEnter" @pointerleave="hide" @pointerdown="hide" @focusin="onFocus" @focusout="hide">
    <slot />
    <span :id="id" ref="tip" role="tooltip" popover="manual" class="kou-tip">{{ text }}</span>
  </span>
</template>
