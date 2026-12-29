<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from "vue";
import { controlAttrs } from "./content.js";
import KouPopup from "./KouPopup.vue";
import { useKouLocale } from "./locale.js";
import type { KouSelectOption } from "./types.js";

defineOptions({ inheritAttrs: false });
const { options, disabled } = defineProps<{
  options: readonly KouSelectOption[];
  placeholder?: string;
  disabled?: boolean;
}>();
const model = defineModel<readonly string[]>({ required: true });
const { t } = useKouLocale();

const open = ref(false);
const query = ref("");
const active = ref(0);
const box = useTemplateRef("box");
const input = useTemplateRef("input");
const list = useTemplateRef("list");
const listId = useId();
const found = computed(() => {
  const text = query.value.trim().toLowerCase();
  return options.filter((option) => `${option.label} ${option.hint ?? ""}`.toLowerCase().includes(text));
});
const tags = computed(() => model.value.map((id) => {
  const option = options.find((item) => item.value === id);
  return { id, label: option?.label ?? id, locked: disabled || option?.disabled };
}));

function close() {
  open.value = false;
  query.value = "";
}
function show() {
  if (open.value || disabled) return;
  active.value = 0;
  open.value = true;
}
function remove(id: string) {
  model.value = model.value.filter((other) => other !== id);
}
function toggle(option: KouSelectOption | undefined) {
  if (!option || option.disabled) return;
  if (model.value.includes(option.value)) remove(option.value);
  else model.value = [...model.value, option.value];
}
function onInput(e: Event) {
  if (e.target instanceof HTMLInputElement) query.value = e.target.value;
  active.value = 0;
  open.value = true;
}
function onPointerdown(e: PointerEvent) {
  if (e.target === input.value) return;
  e.preventDefault();
  input.value?.focus();
}
function onKeydown(e: KeyboardEvent) {
  if (e.isComposing) return;
  if (e.key === "Tab") return close();
  if (e.key === "Backspace" && query.value === "") {
    if (model.value.length > 0) model.value = model.value.slice(0, -1);
    return;
  }
  const count = found.value.length;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (!open.value) show();
    else if (count > 0) active.value = (active.value + (e.key === "ArrowDown" ? 1 : -1) + count) % count;
  } else if (e.key === "Enter") {
    if (open.value) toggle(found.value[active.value]);
    else show();
  } else if (e.key === "Escape" && open.value) close();
  else return;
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
    <div ref="box" :data-open="open || undefined" :data-disabled="disabled || undefined" class="kou-input kou-multi" @pointerdown="onPointerdown" @click="show">
      <!-- First in the markup, so clicking a field label reaches it and not a remove button -->
      <input
        v-bind="controlAttrs($attrs)"
        ref="input"
        role="combobox"
        aria-haspopup="listbox"
        aria-autocomplete="list"
        :aria-expanded="open"
        :aria-controls="open ? listId : undefined"
        :aria-activedescendant="open && found[active] ? `${listId}-${active}` : undefined"
        autocomplete="off"
        :disabled="disabled"
        :value="query"
        :placeholder="model.length > 0 ? '' : placeholder ?? t('pickOption')"
        @input="onInput"
        @keydown="onKeydown"
      />
      <span v-for="tag in tags" :key="tag.id" class="kou-tag">
        <span class="truncate">{{ tag.label }}</span>
        <button type="button" tabindex="-1" :aria-label="t('removeFile', { name: tag.label })" :disabled="tag.locked" @click.stop="remove(tag.id)">×</button>
      </span>
    </div>
    <KouPopup v-if="open" :anchor="box" match-width @close="close">
      <div v-if="found.length === 0" class="kou-no-match">{{ t("noMatch") }}</div>
      <ul v-show="found.length > 0" :id="listId" ref="list" role="listbox" aria-multiselectable="true" class="list-none m-0 p-1 max-h-[280px] overflow-y-auto">
        <li
          v-for="(option, idx) in found"
          :id="`${listId}-${idx}`"
          :key="option.value"
          role="option"
          :aria-selected="model.includes(option.value)"
          :aria-disabled="option.disabled || undefined"
          :data-active="idx === active || undefined"
          class="kou-option"
          @pointermove="active = idx"
          @pointerdown.prevent
          @click="toggle(option)"
        >
          <span aria-hidden="true" class="kou-tick" :data-state="model.includes(option.value) ? 'all' : 'none'" />
          <span class="flex-1 truncate">{{ option.label }}</span>
          <span v-if="option.hint" class="text-xs kou-tabular" style="color: var(--ink-3)">{{ option.hint }}</span>
        </li>
      </ul>
    </KouPopup>
  </span>
</template>
