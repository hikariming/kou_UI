<script setup lang="ts">
defineProps<{
  /** "success" and "error" draw an icon; pass a short text such as "404" to show it instead */
  status: "success" | "error" | (string & {});
  title: string;
  text?: string;
}>();
defineSlots<{ default?: () => unknown; actions?: () => unknown }>();
</script>

<template>
  <div class="py-12 px-4 flex flex-col items-center text-center">
    <span
      v-if="status === 'success' || status === 'error'"
      aria-hidden="true"
      class="w-16 h-16 rounded-full flex items-center justify-center"
      :style="{
        backgroundColor: status === 'success' ? 'var(--accent)' : 'var(--mark-alert)',
        color: status === 'success' ? 'var(--accent-fg)' : 'var(--vp-bg)'
      }"
    >
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path :d="status === 'success' ? 'M5 12.5l4.5 4.5L19 7.5' : 'M7 7l10 10M17 7L7 17'" />
      </svg>
    </span>
    <span v-else class="text-[96px] font-semibold leading-none tracking-tight kou-tabular" style="color: var(--accent)">{{ status }}</span>
    <h2 class="mt-6 text-2xl font-semibold">{{ title }}</h2>
    <p v-if="text" class="mt-2 max-w-lg text-sm" style="color: var(--ink-2)">{{ text }}</p>
    <div v-if="$slots.actions" class="mt-6 flex flex-wrap justify-center gap-2"><slot name="actions" /></div>
    <div v-if="$slots.default" class="mt-8 w-full max-w-3xl text-left"><slot /></div>
  </div>
</template>
