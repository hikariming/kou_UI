<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { addTags, splitTags } from "@kou-ui/tokens";
import { controlAttrs } from "./content.js";
import { useKouLocale } from "./locale.js";

defineOptions({ inheritAttrs: false });
const { max, validate, disabled } = defineProps<{
  placeholder?: string;
  /** The most tags allowed */
  max?: number;
  /** Return false to refuse a tag. It stays in the field, marked in red. */
  validate?: (tag: string) => boolean;
  disabled?: boolean;
}>();
const model = defineModel<readonly string[]>({ required: true });
const { t } = useKouLocale();
const text = ref("");
const refused = ref(false);
const input = useTemplateRef("input");

function add(typed: string) {
  const { tags, rejected } = addTags(model.value, splitTags(typed), { max, validate });
  if (tags.length > model.value.length) model.value = tags;
  text.value = rejected.join(", ");
  refused.value = rejected.length > 0;
}
function onInput(e: Event) {
  if (e.target instanceof HTMLInputElement) text.value = e.target.value;
  refused.value = false;
}
function onKeydown(e: KeyboardEvent) {
  if (e.isComposing) return;
  const comma = e.key === "," || e.key === "，";
  if (e.key === "Backspace" && text.value === "" && model.value.length > 0) model.value = model.value.slice(0, -1);
  else if ((e.key === "Enter" || comma) && text.value.trim()) add(text.value);
  else if (!comma) return;
  e.preventDefault();
}
function onPaste(e: ClipboardEvent) {
  const pasted = e.clipboardData?.getData("text") ?? "";
  if (splitTags(pasted).length < 2) return;
  e.preventDefault();
  add(`${text.value}${pasted}`);
}
function onBlur() {
  if (text.value.trim()) add(text.value);
}
function onPointerdown(e: PointerEvent) {
  if (e.target === input.value) return;
  e.preventDefault();
  input.value?.focus();
}
</script>

<template>
  <div :data-disabled="disabled || undefined" class="kou-input kou-multi" :class="$attrs.class" :style="$attrs.style as string" @pointerdown="onPointerdown">
    <!-- First in the markup, so clicking a field label reaches it and not a remove button -->
    <input
      v-bind="controlAttrs($attrs)"
      ref="input"
      :aria-invalid="refused || ($attrs['aria-invalid'] as boolean) || undefined"
      autocomplete="off"
      :disabled="disabled"
      :value="text"
      :placeholder="model.length > 0 ? '' : placeholder ?? t('addTag')"
      @input="onInput"
      @paste="onPaste"
      @keydown="onKeydown"
      @blur="onBlur"
    />
    <span v-for="tag in model" :key="tag" class="kou-tag">
      <span class="truncate">{{ tag }}</span>
      <button type="button" tabindex="-1" :aria-label="t('removeFile', { name: tag })" :disabled="disabled" @click="model = model.filter((other) => other !== tag)">×</button>
    </span>
  </div>
</template>
