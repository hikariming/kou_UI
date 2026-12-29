<script setup lang="ts">
import { KouAnchor, KouDescriptions } from "@kou-ui/vue";

const sections = [
  { id: "anchor-base", label: "基本信息", items: [{ label: "编号", value: "R-01" }, { label: "位置", value: "焊接车间" }] },
  { id: "anchor-run", label: "运行数据", items: [{ label: "今日产量", value: "412" }, { label: "节拍", value: "58 s" }] },
  { id: "anchor-care", label: "保养记录", items: [{ label: "上次保养", value: "2026-12-01" }, { label: "负责人", value: "陈立" }] }
];
</script>

<template>
  <div class="flex gap-8">
    <div class="h-64 flex-1 overflow-y-auto pr-4 space-y-8">
      <section v-for="section in sections" :id="section.id" :key="section.id" class="min-h-40">
        <h3 class="pb-3 text-[13px] font-semibold">{{ section.label }}</h3>
        <KouDescriptions :items="section.items" />
      </section>
    </div>
    <div class="w-32 shrink-0"><KouAnchor :items="sections" /></div>
  </div>
</template>
