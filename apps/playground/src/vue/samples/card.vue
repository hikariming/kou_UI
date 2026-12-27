<script setup lang="ts">
import { KouAvatar, KouCard, KouDescriptions } from "@kou-ui/vue";

const items = [
  { label: "申请人", value: "林岚" },
  { label: "部门", value: "体验设计组" },
  { label: "日期", value: "2026-12-18" }
];
</script>

<template>
  <KouCard title="申请信息">
    <template #extra><KouAvatar name="林岚" :size="24" /></template>
    <KouDescriptions :items="items" />
  </KouCard>
</template>
