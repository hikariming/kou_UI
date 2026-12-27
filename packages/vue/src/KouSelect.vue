<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from "vue";
import { controlAttrs } from "./content.js";
import KouPopup from "./KouPopup.vue";
import type { KouSelectOption } from "./types.js";

defineOptions({ inheritAttrs: false });
const { options } = defineProps<{
  options: readonly KouSelectOption[];
  /** Shown while the value is an empty string */
  placeholder?: string;
  /** Adds a hidden input, for native forms */
  name?: string;
}>();
const model = defineModel<string>({ required: true });

const open = ref(false);
const active = ref(-1);
const trigger = useTemplateRef("trigger");
const list = useTemplateRef("list");
const listId = useId();
const selected = computed(() => options.find((option) => option.value === model.value));
let typed = { text: "", at: 0 };

function show() {
  const current = options.findIndex((option) => option.value === model.value);
  active.value = current >= 0 ? current : options.findIndex((option) => !option.disabled);
  open.value = true;
}
function pick(idx: number) {
  const option = options[idx];
  if (!option || option.disabled) return;
  open.value = false;
  if (option.value !== model.value) model.value = option.value;
}
/** Nearest enabled option from idx in one direction */
function seek(idx: number, direction: 1 | -1) {
  for (let i = idx; i >= 0 && i < options.length; i += direction) {
    if (options[i].disabled) continue;
    active.value = i;
    return;
  }
}
function onKeydown(e: KeyboardEvent) {
  if (!open.value) {
    if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) return;
    e.preventDefault();
    show();
    return;
  }
  if (e.key === "Tab") {
    open.value = false;
    return;
  }
  if (e.key === "ArrowDown") seek(active.value + 1, 1);
  else if (e.key === "ArrowUp") seek(active.value - 1, -1);
  else if (e.key === "Home") seek(0, 1);
  else if (e.key === "End") seek(options.length - 1, -1);
  else if (e.key === "Enter" || e.key === " ") pick(active.value);
  else if (e.key === "Escape") open.value = false;
  else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
    const text = ((e.timeStamp - typed.at < 700 ? typed.text : "") + e.key).toLowerCase();
    typed = { text, at: e.timeStamp };
    const match = options.findIndex((option) => !option.disabled && option.label.toLowerCase().startsWith(text));
    if (match >= 0) active.value = match;
  } else return;
  e.preventDefault();
  e.stopPropagation();
}
watch([open, active], async () => {
  if (!open.value) return;
  await nextTick();
  list.value?.children[active.value]?.scrollIntoView({ block: "nearest" });
});
</script>

<template>
  <span class="relative block" :class="$attrs.class" :style="$attrs.style as string">
    <button
      v-bind="controlAttrs($attrs)"
      ref="trigger"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :aria-controls="open ? listId : undefined"
      :aria-activedescendant="open && active >= 0 ? `${listId}-${active}` : undefined"
      :data-open="open || undefined"
      class="kou-input kou-control w-full pl-3 pr-2.5 flex items-center gap-2 text-left cursor-pointer"
      @click="open ? (open = false) : show()"
      @keydown="onKeydown"
    >
      <span class="flex-1 min-w-0 truncate" :style="selected ? undefined : { color: 'var(--ink-3)' }">{{ selected?.label ?? placeholder }}</span>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" class="kou-caret shrink-0">
        <path d="M3.5 5.25L7 8.75l3.5-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <input v-if="name" type="hidden" :name="name" :value="model" />
    <KouPopup v-if="open" :anchor="trigger" match-width @close="open = false">
      <ul :id="listId" ref="list" role="listbox" class="list-none m-0 p-1 max-h-[280px] overflow-y-auto">
        <li
          v-for="(option, idx) in options"
          :id="`${listId}-${idx}`"
          :key="option.value"
          role="option"
          :aria-selected="option.value === model"
          :aria-disabled="option.disabled || undefined"
          :data-active="idx === active || undefined"
          class="kou-option"
          @pointermove="option.disabled || (active = idx)"
          @pointerdown.prevent
          @click="pick(idx)"
        >
          <span class="flex-1 truncate">{{ option.label }}</span>
          <span v-if="option.hint" class="text-xs kou-tabular" style="color: var(--ink-3)">{{ option.hint }}</span>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" class="shrink-0" :style="{ visibility: option.value === model ? 'visible' : 'hidden', color: 'var(--accent-ink)' }">
            <path d="M3 7.4l2.7 2.7L11 4.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </li>
      </ul>
    </KouPopup>
  </span>
</template>
