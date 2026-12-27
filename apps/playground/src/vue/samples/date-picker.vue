<script setup lang="ts">
import { ref } from "vue";
import { KouDatePicker, KouDateRangePicker, KouField } from "@kou-ui/vue";

const day = ref("");
const range = ref({ start: "", end: "" });
</script>

<template>
  <div class="max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-5">
    <KouField label="交货日期"><KouDatePicker v-model="day" /></KouField>
    <KouField label="统计时间"><KouDateRangePicker v-model="range" /></KouField>
  </div>
</template>
