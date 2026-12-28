<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { KouContent } from "./content.js";
import KouKbd from "./KouKbd.vue";
import type { KouCommandItem } from "./types.js";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { items, placeholder } = defineProps<{ items: readonly KouCommandItem[]; placeholder?: string }>();
const open = defineModel<boolean>("open", { required: true });
const emit = defineEmits<{ select: [item: KouCommandItem] }>();

const query = ref("");
const active = ref(0);
const input = useTemplateRef("input");
const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return q ? items.filter((item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)) : items;
});

function onGlobalKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    open.value = !open.value;
  } else if (e.key === "Escape" && open.value) open.value = false;
}
onMounted(() => window.addEventListener("keydown", onGlobalKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onGlobalKey));

watch([query, open], () => {
  active.value = 0;
});
watch(
  open,
  async (on) => {
    if (!on) return;
    await nextTick();
    input.value?.focus();
  },
  { immediate: true }
);

function pick(item: KouCommandItem | undefined) {
  if (!item) return;
  open.value = false;
  item.onSelect?.();
  emit("select", item);
}
function onKeydown(e: KeyboardEvent) {
  // Enter also confirms Chinese input; that one is not a choice
  if (e.isComposing) return;
  const count = filtered.value.length;
  if (e.key === "ArrowDown") active.value = count ? (active.value + 1) % count : 0;
  else if (e.key === "ArrowUp") active.value = count ? (active.value - 1 + count) % count : 0;
  else if (e.key === "Enter") pick(filtered.value[active.value]);
  else return;
  e.preventDefault();
}
</script>

<template>
  <div v-if="open" class="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4" style="background-color: rgba(9, 10, 14, 0.55)" @click.self="open = false">
    <div
      role="dialog"
      aria-modal="true"
      :aria-label="t('search')"
      class="kou-on-canvas w-full max-w-lg overflow-hidden"
      style="background-color: var(--vp-bg); color: var(--ink-1); border-radius: var(--panel-radius); border: 1px solid var(--rule-strong); box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35)"
    >
      <div class="px-4 py-3 flex items-center gap-2.5" style="border-bottom: 1px solid var(--rule)">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" style="color: var(--ink-3)">
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5L13.5 13.5" />
        </svg>
        <input ref="input" v-model="query" :placeholder="placeholder ?? t('commandPlaceholder')" :aria-label="placeholder" class="flex-1 bg-transparent outline-none text-xs" style="color: var(--ink-1)" @keydown="onKeydown" />
        <KouKbd>ESC</KouKbd>
      </div>
      <div class="max-h-[320px] overflow-y-auto p-2 space-y-0.5 text-xs">
        <div v-if="filtered.length === 0" class="py-8 text-center" style="color: var(--ink-3)">{{ t("noCommands") }}</div>
        <button
          v-for="(item, idx) in filtered"
          :key="item.id"
          type="button"
          class="kou-touch w-full px-3 py-2 flex items-center justify-between gap-3 cursor-pointer text-left"
          :style="{ borderRadius: 'var(--ctrl-radius)', backgroundColor: idx === active ? 'var(--vp-well)' : 'transparent', color: 'var(--ink-1)' }"
          @mouseenter="active = idx"
          @click="pick(item)"
        >
          <span class="flex items-center gap-2.5 min-w-0">
            <span v-if="item.icon" style="color: var(--ink-2)"><KouContent :value="item.icon" :size="14" /></span>
            <span class="font-mono" style="color: var(--ink-3)">{{ item.group }} /</span>
            <span class="truncate" :class="{ 'font-semibold': idx === active }">{{ item.label }}</span>
          </span>
          <KouKbd v-if="item.shortcut">{{ item.shortcut }}</KouKbd>
        </button>
      </div>
    </div>
  </div>
</template>
