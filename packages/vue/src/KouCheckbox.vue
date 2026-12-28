<script setup lang="ts">
import { controlAttrs } from "./content.js";

defineOptions({ inheritAttrs: false });
defineProps<{
  indeterminate?: boolean;
  /** Leave out and pass aria-label when the checkbox stands alone, e.g. in a table */
  label?: string;
}>();
const model = defineModel<boolean>({ default: false });
</script>

<template>
  <label class="kou-check inline-flex items-center gap-2 text-[13px] align-middle cursor-pointer" :class="$attrs.class" :style="$attrs.style as string">
    <input v-model="model" type="checkbox" v-bind="controlAttrs($attrs)" :indeterminate="indeterminate" class="kou-checkbox" />
    <slot>{{ label }}</slot>
  </label>
</template>
