<script setup lang="ts">
import { ref } from "vue";
import { KouField, KouMultiSelect } from "@kou-ui/vue";

const skills = [
  { value: "weld", label: "焊接", hint: "12" },
  { value: "paint", label: "喷涂", hint: "8" },
  { value: "assembly", label: "装配", hint: "21" },
  { value: "check", label: "质检", hint: "6" },
  { value: "crane", label: "吊装", hint: "3" }
];
const picked = ref<readonly string[]>(["weld", "check"]);
</script>

<template>
  <div class="max-w-sm">
    <KouField label="需要的技能">
      <KouMultiSelect v-model="picked" :options="skills" />
    </KouField>
  </div>
</template>
