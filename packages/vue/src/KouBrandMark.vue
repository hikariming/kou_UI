<script setup lang="ts">
const { size = 15 } = defineProps<{ size?: number }>();
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" aria-hidden="true">
    <path d="M5.2 1.8H12.8L16.2 5.2V12.8L12.8 16.2H5.2L1.8 12.8V5.2L5.2 1.8Z" />
    <path d="M6.2 6.2H11.8V9H6.2V11.8H11.8" stroke-linecap="round" />
  </svg>
</template>
