<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef, watch } from "vue";
import { controlAttrs } from "./content.js";
import KouPopup from "./KouPopup.vue";
import type { KouSelectOption } from "./types.js";

defineOptions({ inheritAttrs: false });
const { options, filter = true } = defineProps<{
  /** Suggestions. Those containing the text are shown. */
  options: readonly KouSelectOption[];
  /** Set to false when the options come from a server that has filtered them already */
  filter?: boolean;
}>();
/** A suggestion was picked. The field shows its label. */
const emit = defineEmits<{ pick: [option: KouSelectOption] }>();
/** The text in the field; anything may be typed */
const model = defineModel<string>({ required: true });

const open = ref(false);
const active = ref(-1);
const box = useTemplateRef("box");
const list = useTemplateRef("list");
const listId = useId();
const found = computed(() => {
  const text = model.value.trim().toLowerCase();
  return (filter ? options.filter((option) => `${option.label} ${option.hint ?? ""}`.toLowerCase().includes(text)) : options).slice(0, 50);
});
const shown = computed(() => open.value && found.value.length > 0);

function pick(option: KouSelectOption) {
  if (option.disabled) return;
  open.value = false;
  model.value = option.label;
  emit("pick", option);
}
function onInput(e: Event) {
  if (e.target instanceof HTMLInputElement) model.value = e.target.value;
  active.value = -1;
  open.value = true;
}
function onKeydown(e: KeyboardEvent) {
  if (e.isComposing) return;
  const count = found.value.length;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (!shown.value) {
      open.value = true;
      active.value = 0;
    } else active.value = (active.value + (e.key === "ArrowDown" ? 1 : -1) + count) % count;
  } else if (e.key === "Enter" && shown.value && found.value[active.value]) pick(found.value[active.value]);
  else if (e.key === "Escape" && shown.value) open.value = false;
  else return;
  e.preventDefault();
  e.stopPropagation();
}
watch(active, async () => {
  await nextTick();
  list.value?.children[active.value]?.scrollIntoView({ block: "nearest" });
});
</script>

<template>
  <div ref="box" class="kou-input kou-control px-3 flex items-center text-[13px]" :class="$attrs.class" :style="$attrs.style as string">
    <input
      autocomplete="off"
      v-bind="controlAttrs($attrs)"
      type="text"
      role="combobox"
      aria-autocomplete="list"
      :aria-expanded="shown"
      :aria-controls="shown ? listId : undefined"
      :aria-activedescendant="shown && active >= 0 ? `${listId}-${active}` : undefined"
      :value="model"
      class="flex-1 min-w-0 bg-transparent outline-none text-[13px]"
      style="color: var(--ink-1)"
      @input="onInput"
      @keydown="onKeydown"
      @blur="open = false"
    />
    <KouPopup v-if="shown" :anchor="box" match-width @close="open = false">
      <ul :id="listId" ref="list" role="listbox" class="list-none m-0 p-1 max-h-[280px] overflow-y-auto" @pointerdown.prevent>
        <li
          v-for="(option, idx) in found"
          :id="`${listId}-${idx}`"
          :key="option.value"
          role="option"
          :aria-selected="idx === active"
          :aria-disabled="option.disabled || undefined"
          :data-active="idx === active || undefined"
          class="kou-option font-normal!"
          @pointermove="active = idx"
          @click="pick(option)"
        >
          <span class="flex-1 truncate">{{ option.label }}</span>
          <span v-if="option.hint" class="text-xs kou-tabular" style="color: var(--ink-3)">{{ option.hint }}</span>
        </li>
      </ul>
    </KouPopup>
  </div>
</template>
