<script setup lang="ts">
import { KouMonochromeHeatmap, type KouHeatmapRow } from "@kou-ui/vue";

const rows: KouHeatmapRow[] = [
  { label: "一号线", levels: [2, 2, 3, 3, 4, 4, 5, 5] },
  { label: "二号线", levels: [1, 1, 2, 3, 3, 4, 4, 5] },
  { label: "三号线", levels: [1, 2, 2, 1, 2, 3, 2, 3] }
];
</script>

<template>
  <KouMonochromeHeatmap title="产线负荷" :rows="rows" />
</template>
