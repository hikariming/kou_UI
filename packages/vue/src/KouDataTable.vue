<script setup lang="ts" generic="Row">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import { KouContent } from "./content.js";
import KouCheckbox from "./KouCheckbox.vue";
import KouPagination from "./KouPagination.vue";
import type { KouContentValue, KouTableColumn } from "./types.js";
import { useKouLocale } from "./locale.js";

const i18n = useKouLocale();
const { t } = i18n;
const { columns, rows, getRowKey, pageSize, emptyText, loading = false, onSelectRow } = defineProps<{
  columns: readonly KouTableColumn<Row>[];
  rows: readonly Row[];
  getRowKey: (row: Row) => string;
  selectedKey?: string;
  /** Splits rows into pages */
  pageSize?: number;
  emptyText?: string;
  /** Replaces the rows with grey placeholders */
  loading?: boolean;
  /** Scrolls the rows inside the table and keeps the header in view */
  maxHeight?: number;
  /** Listen to @select-row to make rows clickable */
  onSelectRow?: (row: Row) => void;
}>();
/** Optional: v-model:checked-keys adds a checkbox column */
const checkedKeys = defineModel<readonly string[]>("checkedKeys");
defineSlots<{ [name: `cell-${string}`]: (props: { row: Row }) => unknown }>();

const sort = ref<{ key: string; desc: boolean } | null>(null);
const page = ref(1);

const sorted = computed(() => {
  const by = sort.value;
  const sortValue = columns.find((col) => col.key === by?.key)?.sortValue;
  if (!by || !sortValue) return rows;
  const direction = by.desc ? -1 : 1;
  return [...rows].sort((a, b) => {
    const x = sortValue(a);
    const y = sortValue(b);
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), i18n.locale.code)) * direction;
  });
});
// Filtering can leave fewer pages than before
const pageCount = computed(() => (pageSize ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1));
const currentPage = computed(() => Math.min(page.value, pageCount.value));
const visible = computed(() => (pageSize ? sorted.value.slice((currentPage.value - 1) * pageSize, currentPage.value * pageSize) : sorted.value));

const checkable = computed(() => checkedKeys.value !== undefined);
const checked = computed(() => new Set(checkedKeys.value));
const visibleKeys = computed(() => visible.value.map((row) => getRowKey(row)));
const checkedCount = computed(() => visibleKeys.value.filter((key) => checked.value.has(key)).length);

function setChecked(keys: readonly string[], on: boolean) {
  const next = new Set(checkedKeys.value);
  for (const key of keys) {
    if (on) next.add(key);
    else next.delete(key);
  }
  checkedKeys.value = [...next];
}
function toggleSort(key: string) {
  sort.value = { key, desc: sort.value?.key === key ? !sort.value.desc : false };
}
function direction(key: string) {
  if (sort.value?.key !== key) return undefined;
  return sort.value.desc ? "down" : "up";
}
const cell = (row: Row, col: KouTableColumn<Row>): KouContentValue =>
  col.render ? col.render(row) : (row as Record<string, KouContentValue>)[col.key];

// Rows slide to their new places after sorting, so the eye can follow them
const body = useTemplateRef<HTMLTableSectionElement>("body");
const sortId = computed(() => (sort.value ? `${sort.value.key}${sort.value.desc}` : ""));
let tops = new Map<string, number>();
function measure(animate: boolean) {
  const next = new Map<string, number>();
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const row of body.value?.rows ?? []) {
    const key = row.dataset.key;
    if (key === undefined) continue;
    next.set(key, row.offsetTop);
    const before = tops.get(key);
    if (still || !animate || before === undefined || before === row.offsetTop) continue;
    row.animate([{ transform: `translateY(${before - row.offsetTop}px)` }, { transform: "none" }], {
      duration: 220,
      easing: "cubic-bezier(0.2, 0, 0, 1)"
    });
  }
  tops = next;
}
onMounted(() => measure(false));

// Marks a table that is wider than its box, so CSS can fade the edge and hold the first column
const box = useTemplateRef<HTMLDivElement>("box");
let observer: ResizeObserver | undefined;
function updateEdges() {
  const el = box.value;
  if (!el) return;
  const hidden = el.scrollWidth - el.clientWidth;
  const first = el.querySelector<HTMLElement>("th.kou-pin");
  el.toggleAttribute("data-more", hidden - el.scrollLeft > 1);
  el.toggleAttribute("data-scrolled", el.scrollLeft > 0);
  el.toggleAttribute("data-pin", hidden > 1 && first !== null && first.offsetWidth < el.clientWidth / 2);
}
onMounted(() => {
  const table = box.value?.querySelector("table");
  if (!box.value || !table) return;
  observer = new ResizeObserver(updateEdges);
  observer.observe(box.value);
  observer.observe(table);
});
onBeforeUnmount(() => observer?.disconnect());
watch([() => visibleKeys.value.join("|"), sortId], (now, before) => measure(now[1] !== before[1]), { flush: "post" });
</script>

<template>
  <div class="space-y-3">
    <div ref="box" class="kou-table-scroll w-full overflow-auto" @scroll.passive="updateEdges" :style="{ maxHeight: maxHeight === undefined ? undefined : `${maxHeight}px` }" :aria-busy="loading || undefined">
      <table class="kou-table w-full text-[13px]">
        <thead>
          <tr>
            <th v-if="checkable" class="w-10 pl-4">
              <KouCheckbox
                :aria-label="t('selectPage')"
                :model-value="visible.length > 0 && checkedCount === visible.length"
                :indeterminate="checkedCount > 0 && checkedCount < visible.length"
                @update:model-value="setChecked(visibleKeys, $event)"
              />
            </th>
            <th
              v-for="(col, idx) in columns"
              :key="col.key"
              :aria-sort="direction(col.key) === undefined ? undefined : direction(col.key) === 'down' ? 'descending' : 'ascending'"
              :class="[col.align === 'right' ? 'text-right' : 'text-left', { 'kou-pin': idx === 0 }]"
            >
              <button v-if="col.sortValue" type="button" class="kou-th-button" :class="{ 'flex-row-reverse': col.align === 'right' }" @click="toggleSort(col.key)">
                {{ col.header }}
                <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true" class="kou-sort shrink-0" :data-direction="direction(col.key)">
                  <path d="M4 1.2L6.8 4.8H1.2z" />
                  <path d="M4 10.8L1.2 7.2h5.6z" />
                </svg>
              </button>
              <template v-else>{{ col.header }}</template>
            </th>
          </tr>
        </thead>
        <tbody ref="body">
          <template v-if="loading">
            <tr v-for="n in Math.min(pageSize ?? 5, 8)" :key="n">
              <td v-for="m in columns.length + (checkable ? 1 : 0)" :key="m">
                <span class="kou-skeleton" :style="{ width: `${48 + (((n - 1) * 3 + (m - 1) * 5) % 4) * 12}%` }" />
              </td>
            </tr>
          </template>
          <template v-else>
            <tr
              v-for="row in visible"
              :key="getRowKey(row)"
              :data-key="getRowKey(row)"
              :tabindex="onSelectRow ? 0 : undefined"
              :class="{ 'is-selected': selectedKey === getRowKey(row), 'is-checked': checked.has(getRowKey(row)), 'cursor-pointer': onSelectRow }"
              @click="onSelectRow?.(row)"
              @keydown.enter.self="onSelectRow?.(row)"
            >
              <td v-if="checkable" class="w-10 pl-4" @click.stop>
                <KouCheckbox :aria-label="t('selectRow', { key: getRowKey(row) })" :model-value="checked.has(getRowKey(row))" @update:model-value="setChecked([getRowKey(row)], $event)" />
              </td>
              <td v-for="(col, idx) in columns" :key="col.key" :class="[col.align === 'right' ? 'text-right' : 'text-left', { 'kou-tabular': col.mono || col.align === 'right', 'kou-pin': idx === 0 }]">
                <slot :name="`cell-${col.key}`" :row="row"><KouContent :value="cell(row, col)" /></slot>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
      <div v-if="!loading && rows.length === 0" class="py-14 flex flex-col items-center gap-3 text-[13px]" style="color: var(--ink-2)">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" stroke="var(--rule-strong)" stroke-width="1.5">
          <rect x="6.75" y="6.75" width="26.5" height="26.5" rx="4" />
          <path d="M12.5 15h15M12.5 20h15M12.5 25h8" stroke-linecap="round" />
        </svg>
        {{ emptyText ?? t("noData") }}
      </div>
    </div>
    <KouPagination v-if="pageSize && rows.length > pageSize" :page="currentPage" :page-size="pageSize" :total="rows.length" @update:page="page = $event" />
  </div>
</template>
