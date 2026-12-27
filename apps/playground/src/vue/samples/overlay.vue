<script setup lang="ts">
import { ref } from "vue";
import { KouButton, KouDropdown, KouModal } from "@kou-ui/vue";

const open = ref(false);
const picked = ref("还没有选择");
const items = [
  { id: "复制", label: "复制" },
  { id: "删除", label: "删除", danger: true }
];
</script>

<template>
  <div class="flex flex-wrap items-center gap-3 text-[13px]">
    <KouButton @click="open = true">打开弹窗</KouButton>
    <KouDropdown label="更多操作" align="left" class="kou-btn-secondary px-4 py-1.5 text-[13px] leading-5 font-medium" :items="items" @select="picked = `选择了${$event}`">
      <template #trigger>更多操作</template>
    </KouDropdown>
    {{ picked }}
    <KouModal v-model:open="open" title="确认提交？">
      提交后会通知负责人。
      <template #footer><KouButton variant="primary" @click="open = false">提交</KouButton></template>
    </KouModal>
  </div>
</template>
