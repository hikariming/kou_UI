<script setup lang="ts">
import { ref } from "vue";
import { KouButton, KouPopconfirm, KouTooltip } from "@kou-ui/vue";
import { KouIconForklift } from "@kou-ui/vue/icons";

const removed = ref(false);
</script>

<template>
  <div class="flex gap-3">
    <KouTooltip text="呼叫叉车">
      <KouButton aria-label="呼叫叉车"><KouIconForklift :size="14" /></KouButton>
    </KouTooltip>
    <KouPopconfirm title="删除这张工单？" text="删除后不能恢复。" confirm-label="删除" danger @confirm="removed = true">
      <KouButton :disabled="removed">{{ removed ? "已删除" : "删除工单" }}</KouButton>
    </KouPopconfirm>
  </div>
</template>
