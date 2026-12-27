<script setup lang="ts">
import { ref } from "vue";
import { KouViewportHeader } from "@kou-ui/vue";

const last = ref("还没有操作");
</script>

<template>
  <KouViewportHeader
    category="项目"
    title="官网改版"
    :meta="last"
    :secondary-actions="[{ label: '分享', shortcut: 'S', onClick: () => (last = '点了分享') }]"
    :primary-action="{ label: '新建报告', shortcut: '⌘E', onClick: () => (last = '点了新建报告') }"
  />
</template>
