<script setup lang="ts">
import KouBrandMark from "./KouBrandMark.vue";

defineProps<{ name: string; href?: string; compact?: boolean }>();
</script>

<template>
  <component :is="href ? 'a' : 'span'" :href="href" :title="href ? name : undefined" class="kou-hit min-w-0 flex items-center gap-2.5 text-[13px] font-semibold">
    <span
      class="w-6 h-6 shrink-0 flex items-center justify-center"
      style="background-color: var(--sh-active); border: 1px solid var(--sh-line); border-radius: var(--ctrl-radius)"
    >
      <slot><KouBrandMark :size="14" /></slot>
    </span>
    <span v-if="!compact" class="truncate">{{ name }}</span>
  </component>
</template>
