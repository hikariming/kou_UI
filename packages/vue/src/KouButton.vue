<script setup lang="ts">
import { KouContent } from "./content.js";
import type { KouButtonProps } from "./types.js";

const { variant = "secondary", size = "md", icon, shortcut, loading = false, disabled = false } = defineProps<KouButtonProps>();
defineSlots<{ default?: () => unknown; icon?: () => unknown }>();
</script>

<template>
  <button
    v-if="variant === 'link'"
    type="button"
    :disabled="disabled || loading"
    class="kou-hit inline-flex items-center gap-1.5 text-[13px] font-medium underline underline-offset-4 cursor-pointer disabled:opacity-45"
    style="color: var(--ink-1)"
  >
    <slot name="icon"><KouContent :value="icon" :size="14" /></slot>
    <span><slot /></span>
  </button>
  <button
    v-else
    type="button"
    :aria-busy="loading || undefined"
    :disabled="disabled || loading"
    class="kou-btn relative font-medium whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
    :class="[
      variant === 'primary' ? 'kou-btn-primary' : variant === 'ghost' ? 'kou-btn-ghost' : 'kou-btn-secondary',
      size === 'sm' ? 'is-small px-2.5 py-1 text-xs' : 'px-4 py-1.5 text-[13px] leading-5',
      loading ? 'is-loading' : 'disabled:opacity-45'
    ]"
  >
    <span v-if="loading" aria-hidden="true" class="kou-spinner" />
    <slot name="icon"><KouContent :value="icon" :size="14" /></slot>
    <span><slot /></span>
    <span v-if="shortcut" class="opacity-60 ml-0.5 text-xs">{{ shortcut }}</span>
  </button>
</template>
