<script setup lang="ts">
import { useId, useTemplateRef } from "vue";
import { useDialog } from "./dialog.js";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
defineProps<{ title: string }>();
defineSlots<{ default?: () => unknown; footer?: () => unknown }>();
const open = defineModel<boolean>("open", { required: true });
const dialog = useTemplateRef("dialog");
const titleId = useId();
useDialog(dialog, open);
</script>

<template>
  <dialog ref="dialog" :aria-labelledby="titleId" class="kou-modal" @cancel.self.prevent="open = false" @mousedown.self="open = false">
    <template v-if="open">
      <header class="px-6 pt-5 flex items-center justify-between gap-4">
        <h2 :id="titleId" class="text-base font-semibold">{{ title }}</h2>
        <button type="button" :aria-label="t('close')" class="kou-touch w-7 h-7 text-lg leading-none cursor-pointer" style="color: var(--ink-2)" @click="open = false">×</button>
      </header>
      <div class="px-6 py-5 text-[13px]"><slot /></div>
      <footer v-if="$slots.footer" class="px-6 pb-5 flex justify-end gap-2"><slot name="footer" /></footer>
    </template>
  </dialog>
</template>
