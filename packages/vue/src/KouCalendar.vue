<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from "vue";
import { addDays, addMonths, fromIso, pad, todayIso } from "./dates.js";
import { useKouLocale } from "./locale.js";

const i18n = useKouLocale();
const { t } = i18n;
const { end = undefined, min, max, autofocus = false } = defineProps<{
  /** Last day of a range. Leave out to pick a single day. */
  end?: string;
  /** Earliest and latest day that can be picked, YYYY-MM-DD */
  min?: string;
  max?: string;
  autofocus?: boolean;
}>();
/** YYYY-MM-DD, or an empty string. In a range this is the first day. */
const model = defineModel<string>({ required: true });
/** Every click on a day, also when it is already picked */
const emit = defineEmits<{ pick: [iso: string] }>();

const today = todayIso();
const cursor = ref(end || model.value || today);
const months = ref(false);
const hover = ref<string | null>(null);
const grid = useTemplateRef("grid");

async function focusDay() {
  await nextTick();
  grid.value?.querySelector<HTMLElement>("[tabindex='0']")?.focus({ preventScroll: true });
}
onMounted(() => {
  if (autofocus) void focusDay();
});
// Follow a value that was changed from outside
watch(model, (value) => {
  if (value && value.slice(0, 7) !== cursor.value.slice(0, 7) && !end) cursor.value = value;
});

const year = computed(() => fromIso(cursor.value).getFullYear());
const month = computed(() => fromIso(cursor.value).getMonth());
const days = computed(() => {
  const first = `${year.value}-${pad(month.value + 1)}-01`;
  const start = addDays(first, -((fromIso(first).getDay() + 6) % 7));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
});
const blocked = (iso: string) => Boolean((min && iso < min) || (max && iso > max));

// While the second day is still open, preview the range up to the pointer
const range = computed(() => {
  const ranged = end !== undefined;
  const value = model.value;
  const other = end || (ranged && value ? (hover.value ?? value) : value);
  const [from, to] = value <= other ? [value, other] : [other, value];
  return { from, to, shown: ranged && value !== "" && from !== to };
});
function rangePart(iso: string) {
  const { from, to, shown } = range.value;
  if (!shown || iso < from || iso > to) return undefined;
  return iso === from ? "start" : iso === to ? "end" : "middle";
}
const picked = (iso: string) => model.value !== "" && (iso === range.value.from || iso === range.value.to);

const MOVES: Readonly<Record<string, (iso: string) => string>> = {
  ArrowLeft: (iso) => addDays(iso, -1),
  ArrowRight: (iso) => addDays(iso, 1),
  ArrowUp: (iso) => addDays(iso, -7),
  ArrowDown: (iso) => addDays(iso, 7),
  PageUp: (iso) => addMonths(iso, -1),
  PageDown: (iso) => addMonths(iso, 1)
};
function onKeydown(e: KeyboardEvent) {
  const next = MOVES[e.key]?.(cursor.value);
  if (!next) return;
  e.preventDefault();
  hover.value = next;
  cursor.value = next;
  void focusDay();
}
function pick(iso: string) {
  cursor.value = iso;
  model.value = iso;
  emit("pick", iso);
}
const ARROWS = [
  { delta: -1, month: "previousMonth", year: "previousYear", path: "M8.5 3.5L5 7l3.5 3.5" },
  { delta: 1, month: "nextMonth", year: "nextYear", path: "M5.5 3.5L9 7l-3.5 3.5" }
] as const;
</script>

<template>
  <div class="kou-calendar w-[252px] select-none text-[13px]">
    <div class="pb-2 flex items-center">
      <button type="button" :aria-expanded="months" class="kou-btn-ghost kou-touch mr-auto px-2 h-7 font-semibold kou-tabular cursor-pointer" style="color: var(--ink-1)" @click="months = !months">
        {{ months ? i18n.formatYear(year) : i18n.formatMonth(year, month) }}
      </button>
      <button
        v-for="arrow in ARROWS"
        :key="arrow.delta"
        type="button"
        :aria-label="t(months ? arrow.year : arrow.month)"
        class="kou-btn-ghost kou-touch w-7 h-7 inline-flex items-center justify-center cursor-pointer"
        @click="cursor = addMonths(cursor, months ? arrow.delta * 12 : arrow.delta)"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path :d="arrow.path" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
    <div v-if="months" class="h-[244px] grid grid-cols-3 gap-1">
      <button
        v-for="(name, n) in i18n.months"
        :key="n"
        type="button"
        :aria-pressed="n === month"
        class="kou-day"
        @click="cursor = addMonths(cursor, n - month); months = false"
      >
        <span>{{ name }}</span>
      </button>
    </div>
    <template v-else>
      <div aria-hidden="true" class="h-7 grid grid-cols-7 items-center text-center text-xs" style="color: var(--ink-3)">
        <span v-for="(day, idx) in i18n.weekdays" :key="idx">{{ day }}</span>
      </div>
      <div ref="grid" role="group" :aria-label="i18n.formatMonth(year, month)" class="grid grid-cols-7" @keydown="onKeydown" @pointerleave="hover = null">
        <button
          v-for="iso in days"
          :key="iso"
          type="button"
          :aria-label="i18n.formatDay(iso)"
          :aria-pressed="picked(iso)"
          :aria-current="iso === today ? 'date' : undefined"
          :tabindex="iso === cursor ? 0 : -1"
          :disabled="blocked(iso)"
          :data-outside="iso.slice(0, 7) !== cursor.slice(0, 7) || undefined"
          :data-range="rangePart(iso)"
          class="kou-day h-9"
          @pointerenter="hover = iso"
          @click="pick(iso)"
        >
          <span class="kou-tabular">{{ Number(iso.slice(8)) }}</span>
        </button>
      </div>
    </template>
  </div>
</template>
