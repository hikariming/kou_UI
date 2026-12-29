<script setup lang="ts">
import { ref } from "vue";
import { KouButton, KouList } from "@kou-ui/vue";
import { KouIconForklift, KouIconRobotArm } from "@kou-ui/vue/icons";

const records = [
  { id: "1", title: "1 号机器人停机", text: "焊枪温度过高，已通知维修。", meta: "14:32", leading: KouIconRobotArm },
  { id: "2", title: "物料已送达", text: "铸件毛坯，400 件。", meta: "13:05", leading: KouIconForklift },
  { id: "3", title: "2 号机器人恢复运行", text: "停机 18 分钟。", meta: "11:47", leading: KouIconRobotArm }
];
const current = ref("1");
</script>

<template>
  <KouList label="今日记录" :items="records" :selected-id="current" @select="current = $event.id">
    <template #actions><KouButton variant="ghost" size="sm">处理</KouButton></template>
  </KouList>
</template>
