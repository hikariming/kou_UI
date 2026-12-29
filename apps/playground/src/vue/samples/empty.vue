<script setup lang="ts">
import { KouButton, KouEmpty, KouSkeleton } from "@kou-ui/vue";
</script>

<template>
  <div class="space-y-8">
    <KouEmpty title="还没有工单" text="新建后会显示在这里。">
      <KouButton>新建工单</KouButton>
    </KouEmpty>
    <div class="max-w-md"><KouSkeleton leading :rows="3" /></div>
  </div>
</template>
