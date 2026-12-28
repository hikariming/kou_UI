<script setup lang="ts">
import { useId, useTemplateRef } from "vue";
import { useDialog } from "./dialog.js";
import KouButton from "./KouButton.vue";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { tone = "sheet" } = defineProps<{
  title: string;
  /** "tray" is dark and narrow, for menus */
  tone?: "sheet" | "tray";
}>();
defineSlots<{
  default?: () => unknown;
  /** Actions pinned to the bottom */
  footer?: () => unknown;
}>();
const open = defineModel<boolean>("open", { required: true });
const dialog = useTemplateRef("dialog");
const titleId = useId();
useDialog(dialog, open);
</script>

<template>
  <dialog ref="dialog" :aria-labelledby="titleId" class="kou-drawer" :class="{ 'is-tray': tone === 'tray' }" @cancel.self.prevent="open = false" @click.self="open = false">
    <div v-if="open" class="h-full flex flex-col">
      <header class="px-6 py-4 flex items-center justify-between gap-4" style="border-bottom: 1px solid var(--rule)">
        <h2 :id="titleId" class="text-sm font-semibold">{{ title }}</h2>
        <KouButton size="sm" variant="ghost" @click="open = false">{{ t("close") }}</KouButton>
      </header>
      <div class="flex-1 overflow-y-auto space-y-6" :class="tone === 'tray' ? 'px-3 py-4' : 'px-6 py-5'"><slot /></div>
      <footer v-if="$slots.footer" class="px-6 py-4 flex items-center justify-end gap-2" style="border-top: 1px solid var(--rule)"><slot name="footer" /></footer>
    </div>
  </dialog>
</template>
