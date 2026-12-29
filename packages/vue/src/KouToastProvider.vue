<script setup lang="ts">
import { provide, shallowRef, useTemplateRef, watch } from "vue";
import ToastItem from "./ToastItem.vue";
import { KOU_TOAST_KEY } from "./toast.js";
import type { KouToastOptions } from "./types.js";

/** Put one near the root, inside KouThemeProvider. */
defineSlots<{ default?: () => unknown }>();
const items = shallowRef<readonly (KouToastOptions & { id: number })[]>([]);
const layer = useTemplateRef("layer");
let nextId = 1;

provide(KOU_TOAST_KEY, (toast) => {
  items.value = [...items.value.slice(-3), { ...(typeof toast === "string" ? { title: toast } : toast), id: nextId++ }];
});
const close = (id: number) => (items.value = items.value.filter((item) => item.id !== id));

watch(() => items.value[items.value.length - 1]?.id ?? 0, (newest) => {
  const el = layer.value;
  if (!el || typeof el.showPopover !== "function") return;
  // The last one shown is on top: come up again when a dialog may have opened since
  if (el.matches(":popover-open") && (newest === 0 || document.querySelector("dialog[open]"))) el.hidePopover();
  if (newest !== 0 && !el.matches(":popover-open")) el.showPopover();
}, { flush: "post" });
</script>

<template>
  <slot />
  <div ref="layer" popover="manual" class="kou-toasts">
    <ToastItem v-for="item in items" :key="item.id" :item="item" @close="close(item.id)" />
  </div>
</template>
