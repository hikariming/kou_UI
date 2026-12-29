<script setup lang="ts">
import { onBeforeUnmount } from "vue";
import { useKouLocale } from "./locale.js";

const { file } = defineProps<{ file: File }>();
defineEmits<{ remove: [] }>();
const { t } = useKouLocale();
const picture = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined;
onBeforeUnmount(() => {
  if (picture) URL.revokeObjectURL(picture);
});
</script>

<template>
  <li :class="picture ? 'kou-composer-picture' : 'kou-chip inline-flex items-center gap-1.5 px-2 py-0.5 text-xs'">
    <img v-if="picture" :src="picture" :alt="file.name" :title="file.name" />
    <span v-else class="max-w-52 truncate">{{ file.name }}</span>
    <button type="button" :aria-label="t('removeFile', { name: file.name })" class="kou-hit cursor-pointer" @click="$emit('remove')">×</button>
  </li>
</template>
