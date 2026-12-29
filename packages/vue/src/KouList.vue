<script setup lang="ts" generic="Item extends KouListItem">
import { KouContent } from "./content.js";
import KouButton from "./KouButton.vue";
import KouEmpty from "./KouEmpty.vue";
import KouSkeleton from "./KouSkeleton.vue";
import { useKouLocale } from "./locale.js";
import type { KouListItem } from "./types.js";

defineProps<{
  /** Name for screen readers */
  label: string;
  items: readonly Item[];
  selectedId?: string;
  loading?: boolean;
  /** Listen to @select to make the rows clickable */
  onSelect?: (item: Item) => void;
  /** Listen to @more to show a button for the next items */
  onMore?: () => void;
}>();
defineSlots<{
  /** Buttons at the end of a row */
  actions?: (props: { item: Item }) => unknown;
  /** Shown instead of the default when there are no items */
  empty?: () => unknown;
}>();
const { t } = useKouLocale();
</script>

<template>
  <div v-if="loading && items.length === 0" role="group" aria-busy="true" :aria-label="label" class="kou-list">
    <div v-for="row in 3" :key="row" class="kou-list-row"><div class="flex-1 py-1.5"><KouSkeleton :rows="2" /></div></div>
  </div>
  <slot v-else-if="items.length === 0" name="empty"><KouEmpty /></slot>
  <div v-else>
    <ul :aria-label="label" :aria-busy="loading || undefined" class="kou-list">
      <li v-for="item in items" :key="item.id" class="kou-list-row" :data-selected="item.id === selectedId || undefined" :data-clickable="onSelect ? true : undefined">
        <component :is="onSelect ? 'button' : 'div'" :type="onSelect ? 'button' : undefined" :aria-current="(onSelect && item.id === selectedId) || undefined" class="kou-list-body" @click="onSelect?.(item)">
          <span v-if="item.leading" class="kou-list-leading"><KouContent :value="item.leading" :size="16" /></span>
          <span class="flex-1 min-w-0">
            <span class="block font-medium">{{ item.title }}</span>
            <span v-if="item.text" class="block" style="color: var(--ink-2)">{{ item.text }}</span>
          </span>
          <span v-if="item.meta !== undefined" class="kou-list-meta kou-tabular">{{ item.meta }}</span>
        </component>
        <span v-if="$slots.actions" class="kou-list-actions"><slot name="actions" :item="item" /></span>
      </li>
    </ul>
    <div v-if="onMore" class="pt-3 text-center"><KouButton variant="ghost" size="sm" :loading="loading" @click="onMore()">{{ t("loadMore") }}</KouButton></div>
  </div>
</template>
