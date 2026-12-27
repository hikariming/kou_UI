<script setup lang="ts">
import { KouBarChart, KouDonutChart, KouGauge, KouLineChart, KouRadarChart, KouSparkline } from "@kou-ui/vue";

const quarters = ["一季度", "二季度", "三季度", "四季度"];
const series = [
  { name: "今年", values: [420, 510, 640, 730] },
  { name: "去年", values: [380, 430, 520, 610], dashed: true }
];
const devices = [
  { label: "手机", value: 62 },
  { label: "电脑", value: 30 },
  { label: "平板", value: 8 }
];
</script>

<template>
  <div class="grid grid-cols-1 xl:grid-cols-2 gap-8 items-center">
    <KouLineChart title="今年与去年的季度对比" :labels="quarters" :series="series" :height="220" area />
    <KouBarChart title="今年与去年的季度对比" :labels="quarters" :series="series" :height="220" />
    <KouDonutChart title="设备占比" :data="devices" />
    <KouRadarChart title="五项评分" :labels="['速度', '质量', '文档', '支持', '易用']" :series="[{ name: '本季', values: [90, 70, 60, 84, 75] }]" />
    <KouGauge label="完成度" :value="68" />
    <KouSparkline title="最近访问" :values="[12, 18, 14, 22, 27, 24, 31]" type="bar" />
  </div>
</template>
