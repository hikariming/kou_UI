<script setup lang="ts">
const { rows = 3 } = defineProps<{
  /** Number of lines */
  rows?: number;
  /** Adds a square at the left, for lists with pictures or icons */
  leading?: boolean;
}>();
</script>

<template>
  <div aria-hidden="true" class="flex gap-3">
    <span v-if="leading" class="kou-skeleton shrink-0" style="width: 32px; height: 32px" />
    <div class="flex-1 space-y-3 py-1">
      <span v-for="row in rows" :key="row" class="kou-skeleton" :style="{ width: row === 1 ? '38%' : row === rows ? '62%' : '92%' }" />
    </div>
  </div>
</template>
