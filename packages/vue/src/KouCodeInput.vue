<script setup lang="ts">
import { onMounted, useTemplateRef } from "vue";
import { controlAttrs } from "./content.js";
import { useKouLocale } from "./locale.js";

defineOptions({ inheritAttrs: false });
const { length = 6, letters = false, disabled, autofocus } = defineProps<{
  length?: number;
  /** Letters as well as digits. They become capitals. */
  letters?: boolean;
  disabled?: boolean;
  autofocus?: boolean;
}>();
/** Every place is filled */
const emit = defineEmits<{ complete: [code: string] }>();
const model = defineModel<string>({ required: true });
const { t } = useKouLocale();
const field = useTemplateRef("field");

onMounted(() => {
  if (autofocus) field.value?.focus();
});
function toEnd() {
  const el = field.value;
  if (el && (el.selectionStart !== el.value.length || el.selectionEnd !== el.value.length)) el.setSelectionRange(el.value.length, el.value.length);
}
function onInput(e: Event) {
  if (!(e.target instanceof HTMLInputElement)) return;
  const typed = e.target.value;
  const next = (letters ? typed.toUpperCase().replace(/[^A-Z0-9]/g, "") : typed.replace(/\D/g, "")).slice(0, length);
  // Vue leaves the field alone when the value stays the same
  e.target.value = next;
  if (next === model.value) return;
  model.value = next;
  if (next.length === length) emit("complete", next);
}
</script>

<template>
  <div class="kou-places" :class="$attrs.class" :style="$attrs.style as string">
    <input
      :aria-label="t('verificationCode')"
      v-bind="controlAttrs($attrs)"
      ref="field"
      autocomplete="one-time-code"
      :autocapitalize="letters ? 'characters' : undefined"
      :inputmode="letters ? 'text' : 'numeric'"
      spellcheck="false"
      :disabled="disabled"
      :value="model"
      @select="toEnd"
      @click="toEnd"
      @keydown="toEnd"
      @input="onInput"
    />
    <span v-for="place in length" :key="place" aria-hidden="true" :data-active="place - 1 === Math.min(model.length, length - 1) || undefined" :data-empty="place > model.length || undefined">{{ model[place - 1] }}</span>
  </div>
</template>
