<script setup lang="ts">
import { nextTick, ref, useId, useTemplateRef } from "vue";
import KouButton from "./KouButton.vue";
import KouPopup from "./KouPopup.vue";
import { useKouLocale } from "./locale.js";

const { onConfirm } = defineProps<{
  title: string;
  /** What will happen */
  text?: string;
  confirmLabel?: string;
  /** For actions that cannot be undone */
  danger?: boolean;
  align?: "left" | "right";
  /** @confirm. Return a promise to show a spinner; the box closes once it succeeds. */
  onConfirm: () => unknown;
}>();
/** The button that asks */
defineSlots<{ default: () => unknown }>();
const { t } = useKouLocale();
const titleId = useId();
const open = ref(false);
const busy = ref(false);
const anchor = useTemplateRef("anchor");
const box = useTemplateRef("box");

async function show() {
  open.value = true;
  await nextTick();
  // Starts on "cancel", so a second Enter does not confirm by accident
  box.value?.querySelector("button")?.focus();
}
function close() {
  open.value = false;
  anchor.value?.querySelector<HTMLElement>("button, a")?.focus();
}
function onKeydown(e: KeyboardEvent) {
  if (e.key !== "Escape" || busy.value) return;
  e.preventDefault();
  e.stopPropagation();
  close();
}
async function confirm() {
  busy.value = true;
  try {
    await onConfirm();
    close();
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <!-- The row or label around the button must not react as well -->
  <span ref="anchor" class="inline-flex" @click.stop="show"><slot /></span>
  <KouPopup v-if="open" :anchor="anchor" :align="align" @close="busy || (open = false)" @keydown="onKeydown">
    <div ref="box" role="alertdialog" :aria-labelledby="titleId" class="kou-popconfirm">
      <div :id="titleId" class="font-semibold">{{ title }}</div>
      <div v-if="text" class="pt-1" style="color: var(--ink-2)">{{ text }}</div>
      <div class="pt-3 flex justify-end gap-2">
        <KouButton size="sm" variant="ghost" :disabled="busy" @click="close">{{ t("cancel") }}</KouButton>
        <KouButton size="sm" :loading="busy" :class="{ 'is-danger': danger }" @click="confirm">{{ confirmLabel ?? t("confirm") }}</KouButton>
      </div>
    </div>
  </KouPopup>
</template>
