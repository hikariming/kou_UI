<script setup lang="ts">
import { KouCarousel } from "@kou-ui/vue";

const steps = [
  { title: "断开电源", text: "按下急停，再把主开关转到 OFF。" },
  { title: "取下旧喷嘴", text: "等温度降到 40 °C 以下，逆时针拧下。" },
  { title: "装上新喷嘴", text: "拧紧后试焊 3 件，检查焊缝。" }
];
</script>

<template>
  <div class="max-w-md">
    <KouCarousel label="更换喷嘴">
      <div v-for="(step, idx) in steps" :key="step.title" class="flex h-44 flex-col justify-between p-5" style="background-color: var(--vp-well)">
        <b class="kou-tabular text-3xl" style="color: var(--accent-ink)">{{ idx + 1 }}</b>
        <div>
          <h3 class="text-[15px] font-semibold">{{ step.title }}</h3>
          <p class="pt-1 text-[13px]" style="color: var(--ink-2)">{{ step.text }}</p>
        </div>
      </div>
    </KouCarousel>
  </div>
</template>
