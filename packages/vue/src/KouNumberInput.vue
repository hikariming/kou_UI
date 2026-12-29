<script setup lang="ts">
import { computed, ref } from "vue";
import { fitNumber, readNumber, stepNumber } from "@kou-ui/tokens";
import { controlAttrs } from "./content.js";
import { useKouLocale } from "./locale.js";

defineOptions({ inheritAttrs: false });
const { min, max, step = 1, precision, disabled, readonly } = defineProps<{
  min?: number;
  max?: number;
  step?: number;
  /** Digits after the decimal point */
  precision?: number;
  /** Shown behind the number */
  unit?: string;
  disabled?: boolean;
  readonly?: boolean;
}>();
/** null while empty */
const model = defineModel<number | null>({ required: true });
const { t } = useKouLocale();

const draft = ref<string | null>(null);
const typed = computed(() => (draft.value === null ? model.value : readNumber(draft.value)));
const locked = computed(() => disabled || readonly);
const shown = computed(() => draft.value ?? (model.value === null ? "" : precision === undefined ? String(model.value) : model.value.toFixed(precision)));
const rules = () => ({ min, max, precision });

function change(next: number | null) {
  draft.value = null;
  if (next !== model.value) model.value = next;
}
/** Typing takes effect on Enter or on leaving */
function commit() {
  if (draft.value === null || typed.value === undefined) return;
  change(typed.value === null ? null : fitNumber(typed.value, rules()));
}
function nudge(amount: number) {
  if (!locked.value) change(stepNumber(typed.value ?? null, amount, rules()));
}
function onKeydown(e: KeyboardEvent) {
  if (e.isComposing) return;
  if (e.key === "Enter") return commit();
  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
  e.preventDefault();
  nudge((e.key === "ArrowUp" ? step : -step) * (e.shiftKey ? 10 : 1));
}
function onInput(e: Event) {
  if (e.target instanceof HTMLInputElement) draft.value = e.target.value;
}
</script>

<template>
  <div class="kou-input kou-control kou-number" :data-disabled="disabled || undefined" :class="$attrs.class" :style="$attrs.style as string">
    <input
      :inputmode="min !== undefined && min >= 0 ? 'decimal' : 'text'"
      autocomplete="off"
      v-bind="controlAttrs($attrs)"
      type="text"
      role="spinbutton"
      :aria-valuenow="typed ?? undefined"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-invalid="typed === undefined || Boolean($attrs['aria-invalid']) || undefined"
      :disabled="disabled"
      :readonly="readonly"
      :value="shown"
      class="kou-tabular"
      @input="onInput"
      @blur="commit"
      @keydown="onKeydown"
    />
    <span v-if="unit" class="kou-number-unit">{{ unit }}</span>
    <button type="button" tabindex="-1" :aria-label="t('decrease')" :disabled="locked || (model !== null && min !== undefined && model <= min)" class="kou-number-step" @click="nudge(-step)">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
    </button>
    <button type="button" tabindex="-1" :aria-label="t('increase')" :disabled="locked || (model !== null && max !== undefined && model >= max)" class="kou-number-step" @click="nudge(step)">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.5 6h7M6 2.5v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
    </button>
  </div>
</template>
