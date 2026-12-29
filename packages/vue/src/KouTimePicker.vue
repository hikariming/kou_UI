<script setup lang="ts">
import { computed, ref } from "vue";
import KouButton from "./KouButton.vue";
import PickerShell from "./PickerShell.vue";
import TimeColumn from "./TimeColumn.vue";
import { useKouLocale } from "./locale.js";

const { seconds, minuteStep = 1 } = defineProps<{
  /** Also pick seconds */
  seconds?: boolean;
  /** Minutes between two choices */
  minuteStep?: number;
  placeholder?: string;
}>();
/** HH:mm, or HH:mm:ss with seconds; an empty string when nothing is picked */
const model = defineModel<string>({ required: true });
const { t } = useKouLocale();
const open = ref(false);

const two = (value: number) => String(value).padStart(2, "0");
const range = (count: number, step: number) => Array.from({ length: Math.ceil(count / step) }, (_, i) => two(i * step));
const parts = computed(() => (model.value ? model.value.split(":") : []));
const columns = computed(() => [
  { label: t("hour"), options: range(24, 1) },
  { label: t("minute"), options: range(60, minuteStep) },
  ...(seconds ? [{ label: t("second"), options: range(60, 1) }] : [])
]);

function set(idx: number, next: string) {
  model.value = columns.value.map((_, i) => (i === idx ? next : parts.value[i] ?? "00")).join(":");
}
function pick(idx: number, next: string) {
  set(idx, next);
  if (idx === columns.value.length - 1) open.value = false;
}
function finish(next: string) {
  model.value = next;
  open.value = false;
}
function now() {
  const date = new Date();
  finish([date.getHours(), date.getMinutes(), date.getSeconds()].slice(0, columns.value.length).map(two).join(":"));
}
</script>

<template>
  <PickerShell v-model:open="open" :text="model || (placeholder ?? t('pickTime'))" :filled="model !== ''">
    <template #icon>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" class="shrink-0" style="color: var(--ink-3)">
        <circle cx="7" cy="7" r="5.25" stroke="currentColor" stroke-width="1.3" />
        <path d="M7 4v3.2l2 1.3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </template>
    <div class="kou-time">
      <TimeColumn v-for="(column, idx) in columns" :key="column.label" :label="column.label" :options="column.options" :value="parts[idx]" :autofocus="idx === 0" @move="set(idx, $event)" @pick="pick(idx, $event)" />
    </div>
    <template #footer>
      <KouButton size="sm" variant="ghost" @click="now">{{ t("now") }}</KouButton>
      <KouButton size="sm" variant="ghost" :disabled="model === ''" @click="finish('')">{{ t("clear") }}</KouButton>
    </template>
  </PickerShell>
</template>
