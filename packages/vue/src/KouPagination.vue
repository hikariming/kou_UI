<script setup lang="ts">
import { computed } from "vue";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { pageSize, total } = defineProps<{ pageSize: number; total: number }>();
/** Starts at 1 */
const page = defineModel<number>("page", { required: true });

const pageCount = computed(() => Math.max(1, Math.ceil(total / pageSize)));
const first = computed(() => (total === 0 ? 0 : (page.value - 1) * pageSize + 1));
const last = computed(() => Math.min(total, page.value * pageSize));
/** First, last and the pages around the current one; null marks a gap. */
const pages = computed<readonly (number | null)[]>(() => {
  const count = pageCount.value;
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const from = Math.max(2, Math.min(page.value - 1, count - 4));
  const to = Math.min(count - 1, Math.max(page.value + 1, 5));
  const middle = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [1, ...(from > 2 ? [null] : []), ...middle, ...(to < count - 1 ? [null] : []), count];
});
</script>

<template>
  <nav :aria-label="t('pagination')" class="flex flex-wrap items-center justify-between gap-3 text-[13px]" style="color: var(--ink-2)">
    <span class="kou-tabular">{{ t("pageRange", { first, last, total }) }}</span>
    <span class="flex items-center gap-0.5">
      <button type="button" :aria-label="t('previousPage')" :title="t('previousPage')" :disabled="page <= 1" class="kou-page" @click="page--">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M8.5 3.5L5 7l3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <template v-for="(item, idx) in pages" :key="item ?? `gap-${idx}`">
        <span v-if="item === null" aria-hidden="true" class="w-7 text-center">…</span>
        <button v-else type="button" :aria-label="t('page', { page: item })" :aria-current="item === page ? 'page' : undefined" class="kou-page kou-tabular" @click="page = item">{{ item }}</button>
      </template>
      <button type="button" :aria-label="t('nextPage')" :title="t('nextPage')" :disabled="page >= pageCount" class="kou-page" @click="page++">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M5.5 3.5L9 7l-3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </span>
  </nav>
</template>
