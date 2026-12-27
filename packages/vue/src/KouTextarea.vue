<script setup lang="ts">
const { rows = 3 } = defineProps<{ rows?: number }>();
const model = defineModel<string>();
</script>

<template>
  <textarea v-model="model" :rows="rows" class="kou-input block w-full px-2.5 py-2 text-[13px] leading-relaxed resize-y" />
</template>
