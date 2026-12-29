<script setup lang="ts">
import { computed, ref } from "vue";
import TransferSide from "./TransferSide.vue";
import { useKouLocale } from "./locale.js";
import type { KouTransferItem } from "./types.js";

const { items } = defineProps<{
  items: readonly KouTransferItem[];
  /** Headings of the left and right side */
  titles?: readonly [string, string];
  /** Show a search field on both sides */
  searchable?: boolean;
}>();
/** Ids on the right side */
const model = defineModel<readonly string[]>({ required: true });
const { t } = useKouLocale();

const marked = ref<ReadonlySet<string>>(new Set());
const left = computed(() => items.filter((item) => !model.value.includes(item.id)));
const right = computed(() => items.filter((item) => model.value.includes(item.id)));
const idsOf = (list: readonly KouTransferItem[]) => list.filter((item) => marked.value.has(item.id)).map((item) => item.id);
const adding = computed(() => idsOf(left.value));
const removing = computed(() => idsOf(right.value));

function mark(ids: readonly string[], on: boolean) {
  const next = new Set(marked.value);
  for (const id of ids) on ? next.add(id) : next.delete(id);
  marked.value = next;
}
function add() {
  const ids = adding.value;
  mark(ids, false);
  model.value = [...model.value, ...ids];
}
function remove() {
  const ids = removing.value;
  mark(ids, false);
  model.value = model.value.filter((id) => !ids.includes(id));
}
</script>

<template>
  <div class="kou-transfer">
    <TransferSide :title="titles?.[0] ?? t('available')" :items="left" :marked="marked" :searchable="searchable" @mark="mark" />
    <div class="kou-transfer-moves">
      <button type="button" :aria-label="t('addSelected')" :title="t('addSelected')" :disabled="adding.length === 0" class="kou-btn-secondary kou-touch kou-transfer-move" @click="add">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M5.5 3.5L9 7l-3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
      <button type="button" :aria-label="t('removeSelected')" :title="t('removeSelected')" :disabled="removing.length === 0" class="kou-btn-secondary kou-touch kou-transfer-move" @click="remove">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M8.5 3.5L5 7l3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </button>
    </div>
    <TransferSide :title="titles?.[1] ?? t('chosen')" :items="right" :marked="marked" :searchable="searchable" @mark="mark" />
  </div>
</template>
