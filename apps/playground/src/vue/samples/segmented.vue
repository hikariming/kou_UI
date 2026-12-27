<script setup lang="ts">
import { ref } from "vue";
import { KouSegmented } from "@kou-ui/vue";

const mode = ref<"fast" | "deep">("fast");
</script>

<template>
  <KouSegmented
    v-model="mode"
    :options="[
      { value: 'fast', label: '快速' },
      { value: 'deep', label: '详细' }
    ]"
  />
</template>
