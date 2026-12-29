<script setup lang="ts">
import { useTemplateRef } from "vue";
import { controlAttrs } from "./content.js";
import KouPopup from "./KouPopup.vue";

defineOptions({ inheritAttrs: false });
defineProps<{
  text: string;
  filled: boolean;
  /** The text is words, not a date or a number */
  prose?: boolean;
}>();
const open = defineModel<boolean>("open", { required: true });
const trigger = useTemplateRef("trigger");

function onKeydown(e: KeyboardEvent) {
  if (e.key !== "Escape" || !open.value) return;
  e.preventDefault();
  e.stopPropagation();
  open.value = false;
  trigger.value?.focus();
}
</script>

<template>
  <span class="relative block" :class="$attrs.class" :style="$attrs.style as string">
    <button
      v-bind="controlAttrs($attrs)"
      ref="trigger"
      type="button"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :data-open="open || undefined"
      class="kou-input kou-control w-full pl-3 pr-2.5 flex items-center gap-2 text-left cursor-pointer"
      @click="open = !open"
      @keydown="onKeydown"
    >
      <span class="flex-1 min-w-0 truncate" :class="prose ? undefined : 'kou-tabular'" :style="filled ? undefined : { color: 'var(--ink-3)' }">{{ text }}</span>
      <slot name="icon"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" class="shrink-0" style="color: var(--ink-3)">
        <rect x="1.75" y="2.75" width="10.5" height="9.5" rx="1.75" stroke="currentColor" stroke-width="1.3" />
        <path d="M2 5.75h10M4.5 1.5v2.25M9.5 1.5v2.25" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" />
      </svg></slot>
    </button>
    <KouPopup v-if="open" :anchor="trigger" @close="open = false" @keydown="onKeydown">
      <div class="px-3 pt-3"><slot /></div>
      <div class="mt-2 px-3 pb-2 pt-2 flex items-center justify-between" style="border-top: 1px solid var(--rule)">
        <slot name="footer" />
      </div>
    </KouPopup>
  </span>
</template>
