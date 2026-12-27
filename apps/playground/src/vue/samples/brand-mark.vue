<script setup lang="ts">
import { KouBrandMark } from "@kou-ui/vue";
</script>

<template>
  <div class="flex items-center gap-6">
    <KouBrandMark :size="16" />
    <KouBrandMark :size="24" />
    <KouBrandMark :size="34" style="color: var(--accent)" />
  </div>
</template>
