<script setup lang="ts">
const { size = 32 } = defineProps<{
  /** The first character is shown when there is no image */
  name: string;
  src?: string;
  size?: number;
}>();
</script>

<template>
  <img v-if="src" :src="src" :alt="name" :width="size" :height="size" class="shrink-0 rounded-full object-cover" />
  <span
    v-else
    aria-hidden="true"
    class="shrink-0 rounded-full inline-flex items-center justify-center font-semibold"
    :style="{
      width: `${size}px`,
      height: `${size}px`,
      fontSize: `${Math.max(12, Math.round(size * 0.42))}px`,
      backgroundColor: 'var(--accent-soft)',
      color: 'var(--accent-ink)'
    }"
    >{{ name.slice(0, 1) }}</span
  >
</template>
