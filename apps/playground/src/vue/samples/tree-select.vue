<script setup lang="ts">
import { ref } from "vue";
import { KouField, KouTreeSelect } from "@kou-ui/vue";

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
const machine = ref("booth-1");
</script>

<template>
  <div class="max-w-sm">
    <KouField label="设备">
      <KouTreeSelect v-model="machine" :nodes="sites" leaf-only />
    </KouField>
  </div>
</template>
