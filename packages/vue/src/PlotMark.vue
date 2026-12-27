<script setup lang="ts">
defineProps<{ color: string; line?: boolean; dashed?: boolean }>();
</script>

<template>
  <svg v-if="line" width="14" height="8" aria-hidden="true" class="shrink-0">
    <line x1="1" x2="13" y1="4" y2="4" :stroke="color" stroke-width="2" stroke-linecap="round" :stroke-dasharray="dashed ? '2.5 3.5' : undefined" />
  </svg>
  <span v-else class="w-2 h-2 shrink-0" :style="{ backgroundColor: color, borderRadius: '2px' }" />
</template>
