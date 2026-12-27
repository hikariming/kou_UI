<script setup lang="ts">
import { ref } from "vue";
import { KouTabs } from "@kou-ui/vue";

const tab = ref<"all" | "open" | "done">("all");
</script>

<template>
  <KouTabs
    v-model="tab"
    :items="[
      { value: 'all', label: '全部', count: 42 },
      { value: 'open', label: '进行中', count: 15 },
      { value: 'done', label: '已完成', count: 27 }
    ]"
  />
</template>
