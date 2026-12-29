<script setup lang="ts">
import { ref } from "vue";
import { KouField, KouTimePicker } from "@kou-ui/vue";

const start = ref("08:30");
const exact = ref("");
</script>

<template>
  <div class="max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-5">
    <KouField label="开始时间">
      <KouTimePicker v-model="start" :minute-step="5" />
    </KouField>
    <KouField label="停机时间">
      <KouTimePicker v-model="exact" seconds />
    </KouField>
  </div>
</template>
