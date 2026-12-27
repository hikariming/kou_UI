<script setup lang="ts">
import { KouTrendChart } from "@kou-ui/vue";

const points = [62, 66, 71, 69, 78, 83, 88].map((primary, i) => ({ label: `W${i + 1}`, primary, secondary: 60 + i * 2 }));
</script>

<template>
  <KouTrendChart title="准时交付率" primary-legend="今年" secondary-legend="去年" :points="points" />
</template>
