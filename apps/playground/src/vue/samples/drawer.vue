<script setup lang="ts">
import { ref } from "vue";
import { KouButton, KouDrawer } from "@kou-ui/vue";

const open = ref(false);
</script>

<template>
  <KouButton @click="open = true">打开详情</KouButton>
  <KouDrawer v-model:open="open" title="订单详情">
    <p class="text-[13px]">按 Esc、点击背景或点“关闭”都可以收起。</p>
    <template #footer><KouButton variant="primary" @click="open = false">审核通过</KouButton></template>
  </KouDrawer>
</template>
