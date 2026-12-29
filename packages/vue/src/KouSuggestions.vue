<script setup lang="ts">
defineProps<{ items: readonly string[] }>();
defineEmits<{ pick: [text: string] }>();
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button v-for="text in items" :key="text" type="button" class="kou-suggestion kou-hit" @click="$emit('pick', text)">{{ text }}</button>
  </div>
</template>
