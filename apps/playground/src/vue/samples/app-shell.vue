<script setup lang="ts">
import { ref } from "vue";
import { Compass, Layers } from "@lucide/vue";
import { KouAppShell, KouViewportHeader, type KouNavItem } from "@kou-ui/vue";

const items: KouNavItem[] = [
  { id: "overview", label: "概览", icon: Compass, badge: 23 },
  { id: "projects", label: "项目", icon: Layers, badge: 27 }
];
const active = ref("overview");
</script>

<template>
  <!-- 整页使用时不用写 style，默认就是全屏高度 -->
  <KouAppShell
    :sidebar="{ brandName: '示例应用', items, activeId: active, workspaces: [{ id: 'back', name: 'core-backend', score: 12 }] }"
    :page-key="active"
    style="height: 340px; border-radius: var(--panel-radius); overflow: hidden"
    @select="active = $event"
  >
    <template #sidebarFooter>示例用户</template>
    <KouViewportHeader :title="items.find((item) => item.id === active)?.label ?? ''" />
  </KouAppShell>
</template>
