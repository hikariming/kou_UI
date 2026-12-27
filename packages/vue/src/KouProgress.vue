<script setup lang="ts">
import { computed } from "vue";

const { value, showValue = true } = defineProps<{
  /** Percentage in [0, 100] */
  value: number;
  label: string;
  showValue?: boolean;
}>();
const percent = computed(() => Math.max(0, Math.min(100, value)));
</script>

<template>
  <div class="w-full flex items-center gap-3 text-[13px]">
    <div role="progressbar" :aria-label="label" :aria-valuenow="percent" aria-valuemin="0" aria-valuemax="100" class="flex-1 h-2 rounded-full overflow-hidden" style="background-color: var(--h1)">
      <div class="h-full rounded-full" :style="{ width: `${percent}%`, backgroundColor: 'var(--accent)' }" />
    </div>
    <span v-if="showValue" class="w-10 text-right kou-tabular">{{ percent }}%</span>
  </div>
</template>
