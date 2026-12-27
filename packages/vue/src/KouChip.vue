<script setup lang="ts">
defineProps<{
  /** Red dot, for exceptions only */
  alertDot?: boolean;
  mono?: boolean;
}>();
</script>

<template>
  <span class="kou-chip px-2 py-0.5 text-xs inline-flex items-center gap-1.5" :class="{ 'font-mono kou-tabular': mono }">
    <span v-if="alertDot" class="w-1.5 h-1.5 rounded-full shrink-0" style="background-color: var(--mark-alert)" />
    <slot />
  </span>
</template>
