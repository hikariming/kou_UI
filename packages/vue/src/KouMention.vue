<script setup lang="ts">
import { computed, nextTick, ref, useId, useTemplateRef } from "vue";
import { mentionAt, type KouMentionQuery } from "@kou-ui/tokens";
import { controlAttrs } from "./content.js";
import KouPopup from "./KouPopup.vue";
import OptionList from "./OptionList.vue";
import type { KouSelectOption } from "./types.js";

defineOptions({ inheritAttrs: false });
const { options, mark = "@", rows = 3 } = defineProps<{
  /** People or things to mention. Read them back from the text with findMentions. */
  options: readonly KouSelectOption[];
  /** The character that opens the list */
  mark?: string;
  rows?: number;
}>();
const model = defineModel<string>({ required: true });
const at = ref<KouMentionQuery | null>(null);
const active = ref(0);
const field = useTemplateRef("field");
const listId = useId();
const found = computed(() => {
  if (!at.value) return [];
  const query = at.value.query.toLowerCase();
  return options.filter((option) => `${option.label} ${option.hint ?? ""}`.toLowerCase().includes(query)).slice(0, 50);
});
const open = computed(() => found.value.length > 0);

function look() {
  const el = field.value;
  if (!el) return;
  at.value = el.selectionStart === el.selectionEnd ? mentionAt(el.value, el.selectionStart, mark) : null;
  active.value = 0;
}
function onInput(e: Event) {
  if (e.target instanceof HTMLTextAreaElement) model.value = e.target.value;
  look();
}
async function pick(option: KouSelectOption) {
  if (!at.value || option.disabled) return;
  const { start, query } = at.value;
  const name = `${mark}${option.label} `;
  const rest = model.value.slice(start + mark.length + query.length).replace(/^ /, "");
  at.value = null;
  model.value = model.value.slice(0, start) + name + rest;
  // The new text puts the caret at the end; move it back behind the name
  await nextTick();
  field.value?.setSelectionRange(start + name.length, start + name.length);
}
function onKeydown(e: KeyboardEvent) {
  if (!open.value || e.isComposing) return;
  const count = found.value.length;
  if (e.key === "ArrowDown") active.value = (active.value + 1) % count;
  else if (e.key === "ArrowUp") active.value = (active.value - 1 + count) % count;
  else if (e.key === "Enter" || e.key === "Tab") void pick(found.value[active.value]);
  else if (e.key === "Escape") at.value = null;
  else return;
  e.preventDefault();
  e.stopImmediatePropagation();
}
</script>

<template>
  <span class="block" :class="$attrs.class" :style="$attrs.style as string">
    <!-- Its own key handler comes first, so Enter picks a name before yours sees it -->
    <textarea
      ref="field"
      :rows="rows"
      :value="model"
      aria-autocomplete="list"
      aria-haspopup="listbox"
      :aria-controls="open ? listId : undefined"
      :aria-activedescendant="open ? `${listId}-${active}` : undefined"
      class="kou-input block w-full px-2.5 py-2 text-[13px] leading-relaxed resize-y"
      @keydown="onKeydown"
      v-bind="controlAttrs($attrs)"
      @input="onInput"
      @click="look"
      @keyup.left="look"
      @keyup.right="look"
      @keyup.home="look"
      @keyup.end="look"
      @blur="at = null"
    />
    <KouPopup v-if="open" :anchor="field" @close="at = null">
      <div class="w-60"><OptionList :id="listId" :options="found" :active="active" @active="active = $event" @pick="pick" /></div>
    </KouPopup>
  </span>
</template>
