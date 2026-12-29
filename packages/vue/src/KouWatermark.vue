<script setup lang="ts">
import { computed } from "vue";
import { watermarkImage } from "@kou-ui/tokens";

const { text, opacity = 0.09, gap = 72 } = defineProps<{
  /** One line or several, such as a name and a date */
  text: string | readonly string[];
  /** 0 to 1 */
  opacity?: number;
  /** Space between two marks in pixels */
  gap?: number;
}>();
const image = computed(() => watermarkImage(typeof text === "string" ? [text] : text, gap));
</script>

<template>
  <div class="kou-watermark">
    <slot />
    <div aria-hidden="true" :style="{ maskImage: image, WebkitMaskImage: image, opacity }" />
  </div>
</template>
