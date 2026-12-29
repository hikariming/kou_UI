<script setup lang="ts">
import { computed, ref } from "vue";
import KouCheckbox from "./KouCheckbox.vue";
import { useKouLocale } from "./locale.js";
import type { KouTransferItem } from "./types.js";

const { items, marked } = defineProps<{ title: string; items: readonly KouTransferItem[]; marked: ReadonlySet<string>; searchable?: boolean }>();
const emit = defineEmits<{ mark: [ids: readonly string[], on: boolean] }>();
const { t } = useKouLocale();
const query = ref("");
const text = computed(() => query.value.trim().toLowerCase());
const found = computed(() => items.filter((item) => `${item.label} ${item.hint ?? ""}`.toLowerCase().includes(text.value)));
const free = computed(() => found.value.filter((item) => !item.disabled).map((item) => item.id));
const count = computed(() => free.value.filter((id) => marked.has(id)).length);
const total = computed(() => items.filter((item) => marked.has(item.id)).length);
</script>

<template>
  <section :aria-label="title" class="kou-transfer-side">
    <header>
      <KouCheckbox :aria-label="t('selectAll')" :disabled="free.length === 0" :model-value="free.length > 0 && count === free.length" :indeterminate="count > 0 && count < free.length" @update:model-value="emit('mark', free, $event)" />
      <span class="flex-1 min-w-0 truncate font-medium">{{ title }}</span>
      <span class="kou-tabular" style="color: var(--ink-3)">{{ total > 0 ? `${total} / ${items.length}` : items.length }}</span>
    </header>
    <input v-if="searchable" v-model="query" :aria-label="t('search')" :placeholder="t('search')" autocomplete="off" class="kou-search" />
    <ul>
      <li v-for="item in found" :key="item.id">
        <KouCheckbox class="kou-transfer-item" :disabled="item.disabled" :model-value="marked.has(item.id)" @update:model-value="emit('mark', [item.id], $event)">
          <span class="flex-1 min-w-0 truncate">{{ item.label }}</span>
          <span v-if="item.hint" class="text-xs kou-tabular" style="color: var(--ink-3)">{{ item.hint }}</span>
        </KouCheckbox>
      </li>
      <li v-if="found.length === 0" class="kou-no-match">{{ t(text ? "noMatch" : "noData") }}</li>
    </ul>
  </section>
</template>
