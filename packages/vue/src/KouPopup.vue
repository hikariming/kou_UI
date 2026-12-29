<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";

const { anchor, matchWidth = false, align = "left" } = defineProps<{
  anchor: HTMLElement | null;
  /** Make the popup at least as wide as its trigger */
  matchWidth?: boolean;
  /** Which edge of the trigger it lines up with */
  align?: "left" | "right";
}>();
const emit = defineEmits<{ close: [] }>();
const popup = useTemplateRef("popup");

const GAP = 6;
const EDGE = 8;

function place() {
  const el = popup.value;
  if (!el || !anchor) return;
  const box = anchor.getBoundingClientRect();
  if (matchWidth) el.style.minWidth = `${box.width}px`;
  const below = window.innerHeight - box.bottom - GAP - EDGE;
  const above = box.top - GAP - EDGE;
  const up = el.offsetHeight > below && above > below;
  el.style.maxHeight = `${Math.max(120, up ? above : below)}px`;
  const left = align === "right" ? box.right - el.offsetWidth : box.left;
  el.style.left = `${Math.max(EDGE, Math.min(left, window.innerWidth - el.offsetWidth - EDGE))}px`;
  el.style.top = up ? `${box.top - GAP - el.offsetHeight}px` : `${box.bottom + GAP}px`;
  el.dataset.side = up ? "top" : "bottom";
}
function onPointer(e: PointerEvent) {
  if (e.target instanceof Node && !popup.value?.contains(e.target) && !anchor?.contains(e.target)) emit("close");
}
// Inside a <label> or a clickable row, a click here must not reach them
function onClick(e: MouseEvent) {
  if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
  e.stopPropagation();
}

let observer: ResizeObserver | undefined;
onMounted(() => {
  const el = popup.value;
  if (!el) return;
  // The browser's top layer, so scrolling containers and dialogs never cut it off
  if (typeof el.showPopover === "function") el.showPopover();
  place();
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(place);
    observer.observe(el);
    if (anchor) observer.observe(anchor);
  }
  window.addEventListener("scroll", place, true);
  window.addEventListener("resize", place);
  document.addEventListener("pointerdown", onPointer);
});
onBeforeUnmount(() => {
  observer?.disconnect();
  window.removeEventListener("scroll", place, true);
  window.removeEventListener("resize", place);
  document.removeEventListener("pointerdown", onPointer);
});
</script>

<template>
  <div ref="popup" popover="manual" class="kou-popover kou-floating" @click="onClick">
    <slot />
  </div>
</template>
