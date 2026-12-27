<script setup lang="ts">
import { KouProgressRing } from "@kou-ui/vue";
</script>

<template>
  <div class="flex items-center gap-6 text-[13px]">
    <span v-for="value in [18, 56, 92]" :key="value" class="inline-flex items-center gap-2">
      <KouProgressRing :value="value" :size="22" :stroke-width="2.4" />
      <span class="kou-tabular">{{ value }}%</span>
    </span>
  </div>
</template>
