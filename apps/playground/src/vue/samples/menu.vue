<script setup lang="ts">
import { ref } from "vue";
import { KouMenu } from "@kou-ui/vue";

const active = ref("table");
const items = [
  { id: "home", label: "首页" },
  {
    id: "list",
    label: "列表",
    children: [
      { id: "table", label: "表格" },
      { id: "card", label: "卡片" }
    ]
  }
];
</script>

<template>
  <div class="kou-shell w-56 p-2.5" style="border-radius: var(--panel-radius)">
    <KouMenu label="示例菜单" :items="items" :active-id="active" @select="active = $event" />
  </div>
</template>
