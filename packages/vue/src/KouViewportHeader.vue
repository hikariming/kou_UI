<script setup lang="ts">
import KouButton from "./KouButton.vue";
import type { KouHeaderAction } from "./types.js";

const { secondaryActions = [] } = defineProps<{
  category?: string;
  title: string;
  meta?: string;
  secondaryActions?: readonly KouHeaderAction[];
  /** The page's single primary action */
  primaryAction?: KouHeaderAction;
}>();
defineSlots<{
  /** Any other controls, shown before the buttons */
  actions?: () => unknown;
}>();
</script>

<template>
  <header class="kou-sheet-header px-4 sm:px-8 py-2.5 min-h-[56px] flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
    <div class="flex items-center gap-2 text-xs min-w-0">
      <template v-if="category">
        <span style="color: var(--ink-2)">{{ category }}</span>
        <span style="color: var(--ink-3)">/</span>
      </template>
      <span class="font-semibold truncate">{{ title }}</span>
      <span v-if="meta" class="font-mono truncate hidden sm:inline" style="color: var(--ink-3)">· {{ meta }}</span>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <slot name="actions" />
      <KouButton v-for="action in secondaryActions" :key="action.label" :icon="action.icon" :shortcut="action.shortcut" @click="action.onClick()">{{ action.label }}</KouButton>
      <KouButton v-if="primaryAction" variant="primary" :icon="primaryAction.icon" :shortcut="primaryAction.shortcut" @click="primaryAction.onClick()">{{ primaryAction.label }}</KouButton>
    </div>
  </header>
</template>
