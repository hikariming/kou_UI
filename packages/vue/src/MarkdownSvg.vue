<script setup lang="ts">
import { ref } from "vue";
import { KouCopyButton, KouImage, KouSegmented, useKouLocale } from "./index.js";

defineProps<{ text: string; src: string }>();
const { t } = useKouLocale();
const view = ref<"picture" | "code">("picture");
</script>

<template>
  <div class="kou-md-code">
    <div class="kou-md-bar">
      <KouSegmented v-model="view" :options="[{ value: 'picture', label: t('showPicture') }, { value: 'code', label: t('showCode') }]" />
      <KouCopyButton :text="text" />
    </div>
    <div v-if="view === 'picture'" class="kou-md-svg"><KouImage :src="src" alt="SVG" /></div>
    <pre v-else tabindex="0"><code>{{ text }}</code></pre>
  </div>
</template>
