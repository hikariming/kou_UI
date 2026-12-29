<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from "vue";
import type { KouSelectOption } from "./types.js";

const { active } = defineProps<{ id: string; options: readonly KouSelectOption[]; active: number }>();
defineEmits<{ active: [index: number]; pick: [option: KouSelectOption] }>();
const list = useTemplateRef("list");
watch(() => active, async () => {
  await nextTick();
  list.value?.children[active]?.scrollIntoView({ block: "nearest" });
});
</script>

<template>
  <ul :id="id" ref="list" role="listbox" class="list-none m-0 p-1 max-h-[280px] overflow-y-auto" @pointerdown.prevent>
    <li
      v-for="(option, idx) in options"
      :id="`${id}-${idx}`"
      :key="option.value"
      role="option"
      :aria-selected="idx === active"
      :aria-disabled="option.disabled || undefined"
      :data-active="idx === active || undefined"
      class="kou-option font-normal!"
      @pointermove="idx === active || $emit('active', idx)"
      @click="$emit('pick', option)"
    >
      <span class="flex-1 truncate">{{ option.label }}</span>
      <span v-if="option.hint" class="text-xs kou-tabular" style="color: var(--ink-3)">{{ option.hint }}</span>
    </li>
  </ul>
</template>
