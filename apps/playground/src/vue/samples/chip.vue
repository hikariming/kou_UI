<script setup lang="ts">
import { KouChip, KouKbd } from "@kou-ui/vue";
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <KouChip mono alert-dot>紧急 · 12 分</KouChip>
    <KouChip mono>达标 · 80 分</KouChip>
    <KouChip>MIT License</KouChip>
    <KouKbd>⌘K</KouKbd>
    <KouKbd>ESC</KouKbd>
  </div>
</template>
