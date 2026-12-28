<script setup lang="ts">
defineProps<{
  /** Read by screen readers; show the visible text next to the switch */
  label: string;
  disabled?: boolean;
}>();
const model = defineModel<boolean>({ default: false });
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    :aria-label="label"
    :disabled="disabled"
    class="kou-hit relative w-8 h-[18px] shrink-0 rounded-full cursor-pointer transition-colors disabled:opacity-45"
    :style="{ backgroundColor: model ? 'var(--accent)' : 'var(--rule-strong)' }"
    @click="model = !model"
  >
    <span
      class="absolute top-[2px] left-[2px] w-3.5 h-3.5 rounded-full transition-transform"
      :style="{ backgroundColor: '#ffffff', transform: model ? 'translateX(14px)' : 'none' }"
    />
  </button>
</template>
