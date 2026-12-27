<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import { KOU_ACCENTS, findAccent } from "@kou-ui/tokens";
import KouPopup from "./KouPopup.vue";
import { useKouTheme } from "./theme.js";

defineOptions({ inheritAttrs: false });
const { accent, mode, seeds, setAccent } = useKouTheme();
const open = ref(false);
const trigger = useTemplateRef("trigger");
const current = computed(() => findAccent(accent.value));

function onKeydown(e: KeyboardEvent) {
  if (e.key !== "Escape") return;
  e.preventDefault();
  e.stopPropagation();
  open.value = false;
  trigger.value?.focus();
}
</script>

<template>
  <button
    ref="trigger"
    type="button"
    aria-label="选择主色"
    title="选择主色"
    aria-haspopup="dialog"
    v-bind="$attrs"
    :aria-expanded="open"
    class="inline-flex items-center justify-center cursor-pointer"
    @click="open = !open"
  >
    <span class="kou-swatch w-4 h-4" style="background-color: var(--accent)" />
  </button>
  <!-- Stays open, so colours can be compared -->
  <KouPopup v-if="open" :anchor="trigger" @close="open = false" @keydown="onKeydown">
    <div role="dialog" aria-label="选择主色" class="w-[248px] p-3">
      <div class="px-1 pb-2 flex items-baseline justify-between gap-3">
        <span class="font-semibold">主色</span>
        <span class="text-xs kou-tabular" style="color: var(--ink-2)">{{ current?.name ?? "自定义" }} {{ seeds.accent }}</span>
      </div>
      <div class="grid grid-cols-4 gap-1">
        <button v-for="item in KOU_ACCENTS" :key="item.id" type="button" :aria-pressed="item.id === current?.id" class="kou-accent-option" @click="setAccent(item.light)">
          <span class="kou-swatch w-7 h-7" :style="{ backgroundColor: item[mode] }" />
          {{ item.name }}
        </button>
      </div>
      <label class="kou-btn-ghost relative mt-2 px-2 py-1.5 flex items-center justify-between gap-3 cursor-pointer">
        自定义颜色
        <span class="kou-swatch w-5 h-5" :style="{ backgroundColor: current ? 'transparent' : 'var(--accent)' }" />
        <input type="color" aria-label="自定义颜色" :value="accent" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" @input="setAccent(($event.target as HTMLInputElement).value)" />
      </label>
    </div>
  </KouPopup>
</template>
