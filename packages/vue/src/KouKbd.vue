<script setup lang="ts">
const { tone = "viewport" } = defineProps<{ tone?: "viewport" | "sidebar" | "onPrimary" }>();

const TONES = {
  sidebar: { border: "1px solid var(--sh-line)", color: "var(--sh-subtle)" },
  onPrimary: { opacity: 0.82 },
  viewport: { border: "1px solid var(--rule-strong)", color: "var(--ink-3)" }
} as const;
</script>

<template>
  <kbd class="font-mono text-xs px-1.5 py-0.5 leading-none inline-flex items-center" :style="[{ borderRadius: 'var(--chip-radius)' }, TONES[tone]]">
    <slot />
  </kbd>
</template>
