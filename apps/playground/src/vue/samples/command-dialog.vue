<script setup lang="ts">
import { ref } from "vue";
import { KouButton, KouCommandDialog } from "@kou-ui/vue";

const open = ref(false);
const last = ref("无");
const items = [
  { id: "new", group: "项目", label: "新建项目", shortcut: "S" },
  { id: "pdf", group: "导出", label: "导出 PDF", shortcut: "⌘E" }
];
</script>

<template>
  <div class="flex flex-wrap items-center gap-4 text-[13px]">
    <KouButton shortcut="⌘K" @click="open = true">打开面板</KouButton>
    <span>最近执行：{{ last }}</span>
    <KouCommandDialog v-model:open="open" :items="items" @select="last = $event.label" />
  </div>
</template>
