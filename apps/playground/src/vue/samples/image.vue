<script setup lang="ts">
import { KouImage } from "@kou-ui/vue";

const picture = (hole: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="#8b9097"/><path d="M0 206H640" stroke="#b4b9c0" stroke-width="42" stroke-dasharray="13 3"/>${hole}</svg>`)}`;
const photos = [
  { alt: "焊缝正常", src: picture("") },
  { alt: "焊缝中断", src: picture('<rect x="260" y="180" width="100" height="52" fill="#8b9097"/>') },
  { alt: "焊缝有气孔", src: picture('<circle cx="320" cy="206" r="9" fill="#2b2e33"/>') }
];
</script>

<template>
  <div class="flex flex-wrap gap-3">
    <KouImage v-for="photo in photos" :key="photo.src" v-bind="photo" :width="160" :height="105" :gallery="photos" />
  </div>
</template>
