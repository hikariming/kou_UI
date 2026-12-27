<script setup lang="ts">
import { ref } from "vue";
import { Download, Send } from "@lucide/vue";
import { KouButton } from "@kou-ui/vue";

const saving = ref(false);
function save() {
  saving.value = true;
  setTimeout(() => (saving.value = false), 1200);
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <KouButton variant="primary" :icon="Send" shortcut="⌘E" :loading="saving" @click="save">新建报告</KouButton>
    <KouButton :icon="Download">导出</KouButton>
    <KouButton variant="ghost">取消</KouButton>
    <KouButton variant="link">了解更多</KouButton>
    <KouButton size="sm" disabled>已禁用</KouButton>
  </div>
</template>
