<script setup lang="ts">
import { controlAttrs } from "./content.js";

defineOptions({ inheritAttrs: false });
defineSlots<{ leading?: () => unknown; trailing?: () => unknown }>();
const model = defineModel<string | number>();
</script>

<template>
  <div class="kou-input kou-control px-3 flex items-center gap-2 text-[13px] leading-5" :class="$attrs.class" :style="$attrs.style as string">
    <span v-if="$slots.leading" class="shrink-0" style="color: var(--ink-3)"><slot name="leading" /></span>
    <input v-model="model" v-bind="controlAttrs($attrs)" class="flex-1 min-w-0 bg-transparent outline-none text-[13px]" style="color: var(--ink-1)" />
    <slot name="trailing" />
  </div>
</template>
