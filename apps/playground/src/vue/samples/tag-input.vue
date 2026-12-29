<script setup lang="ts">
import { ref } from "vue";
import { KouField, KouTagInput } from "@kou-ui/vue";

const batches = ref(["B-1201", "B-1202"]);
const valid = (tag: string) => /^B-\d{4}$/.test(tag);
</script>

<template>
  <div class="max-w-md">
    <KouField label="批次号" hint="格式如 B-1203，最多 6 个">
      <KouTagInput v-model="batches" :max="6" :validate="valid" />
    </KouField>
  </div>
</template>
