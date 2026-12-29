<script setup lang="ts">
import { KouProgress } from "@kou-ui/vue";
import { KouMarkdown } from "@kou-ui/vue/markdown";

const report = [
  "## 停机分析",
  "",
  "1 号机器人今天停机 **2 次**，共 `34` 分钟。",
  "",
  "1. 先检查冷却水流量",
  "2. 再更换焊枪喷嘴",
  "   - 备件在 A-03 货架",
  "",
  "- [x] 已通知维修",
  "- [ ] 恢复后试焊 3 件",
  "",
  "> 温度超过 80 °C 时不要手动复位。",
  "",
  "```python",
  "if temperature > 80:",
  '    robot.stop("overheat")',
  "```",
  "",
  '<svg viewBox="0 0 320 110" fill="none"><path d="M10 95H310M10 40H310" stroke="#d0d3d8"/><path d="M10 80L70 72 130 66 190 30 250 18 310 60" stroke="#b04c06" stroke-width="3"/></svg>',
  "",
  "本周进度：",
  "",
  "```progress",
  "72",
  "```"
].join("\n");
</script>

<template>
  <div class="max-w-xl">
    <KouMarkdown :text="report">
      <template #progress="{ text }"><KouProgress label="进度" :value="Number(text)" /></template>
    </KouMarkdown>
  </div>
</template>
