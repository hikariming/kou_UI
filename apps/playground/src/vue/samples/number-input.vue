<script setup lang="ts">
import { ref } from "vue";
import { KouField, KouNumberInput } from "@kou-ui/vue";

const count = ref<number | null>(40);
const size = ref<number | null>(12.5);
</script>

<template>
  <div class="max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-5">
    <KouField label="数量" hint="1 到 500">
      <KouNumberInput v-model="count" :min="1" :max="500" unit="件" />
    </KouField>
    <KouField label="厚度">
      <KouNumberInput v-model="size" :min="0" :step="0.05" :precision="2" unit="mm" />
    </KouField>
  </div>
</template>
