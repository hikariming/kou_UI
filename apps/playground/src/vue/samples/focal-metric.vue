<script setup lang="ts">
import { KouFocalMetric } from "@kou-ui/vue";

const specs = [
  { label: "平均响应", value: "38 ms", note: "目标 80 ms" },
  { label: "本月请求", value: "86 万次" },
  { label: "待处理告警", value: "0" }
];
</script>

<template>
  <KouFocalMetric caption="本月可用率" value="99.98%" verdict="运行正常" verdict-tone="neutral" :specs="specs">比上月提高 0.03 个百分点。</KouFocalMetric>
</template>
