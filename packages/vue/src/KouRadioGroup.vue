<script setup lang="ts" generic="T extends string">
import { useId } from "vue";
import { KouContent } from "./content.js";
import type { KouRadioOption } from "./types.js";

defineProps<{
  /** Name for screen readers */
  label: string;
  options: readonly KouRadioOption<T>[];
}>();
const model = defineModel<T>({ required: true });
const name = useId();
</script>

<template>
  <div role="radiogroup" :aria-label="label" class="flex flex-wrap gap-x-6 gap-y-2 text-[13px]">
    <label v-for="option in options" :key="option.value" class="kou-check inline-flex items-center gap-2 cursor-pointer">
      <input
        type="radio"
        :name="name"
        :value="option.value"
        :checked="option.value === model"
        class="kou-radio w-3.5 h-3.5 cursor-pointer"
        style="accent-color: var(--accent)"
        @change="model = option.value"
      />
      <KouContent :value="option.label" />
    </label>
  </div>
</template>
