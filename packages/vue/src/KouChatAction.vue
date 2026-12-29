<script setup lang="ts">
import KouButton from "./KouButton.vue";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
defineProps<{
  title: string;
  /** Shown instead of the buttons once decided */
  result?: string;
  busy?: boolean;
}>();
/** What exactly will change */
defineSlots<{ default?: () => unknown }>();
defineEmits<{ confirm: []; cancel: [] }>();
</script>

<template>
  <section :aria-label="title" class="kou-card p-4 space-y-2">
    <div class="font-semibold">{{ title }}</div>
    <div v-if="$slots.default" style="color: var(--ink-2)"><slot /></div>
    <div v-if="result" role="status" style="color: var(--ink-2)">{{ result }}</div>
    <div v-else class="flex flex-wrap gap-2 pt-1">
      <KouButton :loading="busy" @click="$emit('confirm')">{{ t("runAction") }}</KouButton>
      <KouButton variant="ghost" :disabled="busy" @click="$emit('cancel')">{{ t("skipAction") }}</KouButton>
    </div>
  </section>
</template>
