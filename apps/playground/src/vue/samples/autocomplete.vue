<script setup lang="ts">
import { ref } from "vue";
import { KouAutocomplete, KouField } from "@kou-ui/vue";

const parts = [
  { value: "M-1003", label: "铸件毛坯", hint: "M-1003" },
  { value: "M-1010", label: "焊丝", hint: "M-1010" },
  { value: "M-1024", label: "焊枪喷嘴", hint: "M-1024" },
  { value: "M-2001", label: "密封圈", hint: "M-2001" }
];
const part = ref("");
</script>

<template>
  <div class="max-w-sm">
    <KouField label="物料" hint="可以选建议，也可以填新的名称">
      <KouAutocomplete v-model="part" :options="parts" />
    </KouField>
  </div>
</template>
