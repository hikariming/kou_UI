<script setup lang="ts">
import { ref } from "vue";
import { KouTransfer } from "@kou-ui/vue";

const people = [
  { id: "1", label: "陈立", hint: "A-01" },
  { id: "2", label: "林晓", hint: "A-02" },
  { id: "3", label: "周航", hint: "A-03", disabled: true },
  { id: "4", label: "吴敏", hint: "B-01" },
  { id: "5", label: "赵宁", hint: "B-02" }
];
const crew = ref<readonly string[]>(["3", "4"]);
</script>

<template>
  <div class="max-w-2xl">
    <KouTransfer v-model="crew" :items="people" :titles="['全部人员', '本班人员']" searchable />
  </div>
</template>
