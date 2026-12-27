<script setup lang="ts">
defineProps<{
  label: string;
  required?: boolean;
  hint?: string;
  /** Replaces the hint. Also set aria-invalid on the control inside. */
  error?: string;
}>();
</script>

<template>
  <div class="text-[13px] min-w-0">
    <label class="block">
      <span class="block pb-1.5 font-medium">
        {{ label }}<span v-if="required" aria-hidden="true" style="color: var(--mark-alert)"> *</span>
      </span>
      <slot />
    </label>
    <p v-if="error" role="alert" class="pt-1.5" style="color: var(--mark-alert)">{{ error }}</p>
    <p v-else-if="hint" class="pt-1.5" style="color: var(--ink-2)">{{ hint }}</p>
  </div>
</template>
