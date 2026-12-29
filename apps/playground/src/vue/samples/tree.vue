<script setup lang="ts">
import { ref } from "vue";
import { KouTree } from "@kou-ui/vue";

const sites = [
  {
    id: "east",
    label: "东区工厂",
    hint: "5",
    children: [
      {
        id: "weld",
        label: "焊接车间",
        hint: "3",
        children: [
          { id: "robot-1", label: "1 号机器人" },
          { id: "robot-2", label: "2 号机器人" },
          { id: "press-1", label: "1 号冲床", disabled: true }
        ]
      },
      {
        id: "paint",
        label: "喷涂车间",
        hint: "2",
        children: [
          { id: "booth-1", label: "1 号喷房" },
          { id: "oven-1", label: "烘干炉" }
        ]
      }
    ]
  },
  { id: "west", label: "西区工厂", hint: "1", children: [{ id: "pack-1", label: "包装线" }] }
];
const current = ref("robot-1");
const checked = ref<readonly string[]>(["robot-1", "booth-1", "oven-1"]);
</script>

<template>
  <div class="max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-10">
    <KouTree label="设备" :nodes="sites" :selected-id="current" @select="current = $event" />
    <KouTree v-model:checked="checked" label="巡检范围" :nodes="sites" default-expanded="all" />
  </div>
</template>
