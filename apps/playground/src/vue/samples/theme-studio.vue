<script setup lang="ts">
import { KouThemeProvider, KouThemeStudio } from "@kou-ui/vue";
</script>

<template>
  <!-- storage-key 留空：这里的选择不保存，也不影响整个网站 -->
  <KouThemeProvider storage-key="">
    <KouThemeStudio />
  </KouThemeProvider>
</template>
