<script setup lang="ts">
import { ref } from "vue";
import { Search } from "@lucide/vue";
import { KouInput, KouKbd } from "@kou-ui/vue";

const keyword = ref("");
</script>

<template>
  <div class="space-y-3 text-[13px]">
    <KouInput v-model="keyword" placeholder="搜索项目..." class="w-full sm:w-72">
      <template #leading><Search :size="13" /></template>
      <template #trailing><KouKbd>/</KouKbd></template>
    </KouInput>
    <p style="color: var(--ink-2)">输入的内容：{{ keyword || "空" }}</p>
  </div>
</template>
