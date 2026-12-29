<script setup lang="ts">
import { computed, ref } from "vue";
import ImageViewer from "./ImageViewer.vue";
import { useKouLocale } from "./locale.js";
import type { KouPicture } from "./types.js";

defineOptions({ inheritAttrs: false });
const { src, alt, width, height, gallery, preview = true } = defineProps<{
  src: string;
  alt: string;
  width?: number | string;
  height?: number | string;
  /** Pictures to page through once enlarged. Include this one. */
  gallery?: readonly KouPicture[];
  /** Set to false to only show it */
  preview?: boolean;
}>();
const { t } = useKouLocale();
const open = ref(false);
const failed = ref<string>();
/** Marks an SVG without its own width, which would otherwise take no space */
function markSizeless(e: Event) {
  const image = e.currentTarget as HTMLImageElement;
  if (image.getClientRects().length > 0) image.toggleAttribute("data-sizeless", image.hasAttribute("data-sizeless") || image.offsetWidth === 0);
}
const px = (value: number | string | undefined) => (typeof value === "number" ? `${value}px` : value);
const size = computed(() => ({ width: px(width), height: px(height) }));
const pictures = computed(() => (gallery?.some((picture) => picture.src === src) ? gallery : [{ src, alt }]));
</script>

<template>
  <span v-if="failed === src" v-bind="$attrs" role="img" :aria-label="alt" class="kou-image-failed" :style="size">
    {{ t("imageFailed") }}<span v-if="alt" class="block">{{ alt }}</span>
  </span>
  <component
    :is="preview ? 'button' : 'span'"
    v-else
    v-bind="$attrs"
    :type="preview ? 'button' : undefined"
    :aria-label="preview ? (alt ? `${t('viewImage')}: ${alt}` : t('viewImage')) : undefined"
    class="kou-image"
    :style="size"
    @click="open = preview"
  >
    <img :src="src" :alt="alt" loading="lazy" @load="markSizeless" @error="failed = src" />
  </component>
  <ImageViewer v-if="open" :pictures="pictures" :first="pictures.findIndex((picture) => picture.src === src)" @close="open = false" />
</template>
