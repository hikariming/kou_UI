<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import { KOU_ACCENTS, KOU_SIDEBARS, findAccent, findSidebar } from "@kou-ui/tokens";
import KouPopup from "./KouPopup.vue";
import { useKouTheme } from "./theme.js";
import { useKouLocale } from "./locale.js";

const i18n = useKouLocale();
const { t } = i18n;
defineOptions({ inheritAttrs: false });
const { sidebar: withSidebar = false } = defineProps<{
  /** Also offer sidebar background colours */
  sidebar?: boolean;
}>();
const { accent, sidebar, mode, seeds, setAccent, setSidebar } = useKouTheme();
const open = ref(false);
const trigger = useTemplateRef("trigger");
const label = computed(() => (withSidebar ? t("pickColors") : t("pickAccent")));

const sections = computed(() => {
  const dark = mode.value === "dark";
  const list = [
    {
      title: t("accent"),
      customLabel: t("customAccent"),
      options: KOU_ACCENTS.map((item) => ({ id: item.id, name: i18n.nameOf(item.name), value: item.light, color: item[mode.value] })),
      currentId: findAccent(accent.value)?.id,
      color: seeds.value.accent,
      value: accent.value,
      change: setAccent
    }
  ];
  if (withSidebar) {
    list.push({
      title: t("sidebarColor"),
      customLabel: t("customSidebar"),
      options: KOU_SIDEBARS.map((item) => ({ id: item.id, name: i18n.nameOf((dark && item.nameDark) || item.name), value: item.light, color: item[mode.value] })),
      currentId: findSidebar(sidebar.value)?.id,
      color: seeds.value.sidebar,
      value: sidebar.value,
      change: setSidebar
    });
  }
  return list;
});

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
    :aria-label="label"
    :title="label"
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
    <div role="dialog" :aria-label="label" class="w-[256px] p-3">
      <section
        v-for="(section, idx) in sections"
        :key="section.title"
        :aria-label="section.title"
        :class="idx > 0 ? 'mt-2 pt-3' : ''"
        :style="idx > 0 ? { borderTop: '1px solid var(--rule)' } : undefined"
      >
        <div class="px-1 pb-2 flex items-baseline justify-between gap-3">
          <span class="font-semibold">{{ section.title }}</span>
          <span class="text-xs kou-tabular" style="color: var(--ink-2)">
            {{ section.options.find((item) => item.id === section.currentId)?.name ?? t("custom") }} {{ section.color }}
          </span>
        </div>
        <div class="grid grid-cols-4 gap-1">
          <button v-for="item in section.options" :key="item.id" type="button" :aria-pressed="item.id === section.currentId" class="kou-accent-option" @click="section.change(item.value)">
            <span class="kou-swatch w-7 h-7" :style="{ backgroundColor: item.color }" />
            {{ item.name }}
          </button>
        </div>
        <label class="kou-btn-ghost relative mt-1 px-2 py-1.5 flex items-center justify-between gap-3 cursor-pointer">
          {{ section.customLabel }}
          <span class="kou-swatch w-5 h-5" :style="{ backgroundColor: section.currentId ? 'transparent' : section.color }" />
          <input type="color" :aria-label="section.customLabel" :value="section.value" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" @input="section.change(($event.target as HTMLInputElement).value)" />
        </label>
      </section>
    </div>
  </KouPopup>
</template>
