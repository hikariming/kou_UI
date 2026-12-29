<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";
import { filterTree, treePath, type KouTreeNode } from "@kou-ui/tokens";
import KouButton from "./KouButton.vue";
import KouTree from "./KouTree.vue";
import PickerShell from "./PickerShell.vue";
import { useKouLocale } from "./locale.js";

const { nodes } = defineProps<{
  nodes: readonly KouTreeNode[];
  /** Only last-level nodes can be picked */
  leafOnly?: boolean;
  placeholder?: string;
}>();
/** Id of the picked node, or an empty string */
const model = defineModel<string>({ required: true });
const { t } = useKouLocale();

const open = ref(false);
const query = ref("");
const search = useTemplateRef("search");
const tree = useTemplateRef("tree");
const path = computed(() => (model.value ? treePath(nodes, model.value).map((node) => node.label).join(" / ") || model.value : ""));
const found = computed(() => filterTree(nodes, query.value));
const expanded = computed(() => (query.value.trim() ? "all" : nodes.length === 1 ? [nodes[0].id] : []));

function onInput(e: Event) {
  if (e.target instanceof HTMLInputElement) query.value = e.target.value;
}
function onKeydown(e: KeyboardEvent) {
  if (e.key !== "ArrowDown" || e.isComposing) return;
  e.preventDefault();
  tree.value?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]')?.focus();
}
function pick(next: string) {
  model.value = next;
  open.value = false;
}
watch(open, (on) => {
  if (!on) query.value = "";
});
// The field exists only while the popup is open. Wait until the popup is on screen.
watch(search, (field) => {
  if (field) void nextTick(() => field.focus());
});
</script>

<template>
  <PickerShell v-model:open="open" :text="path || (placeholder ?? t('pickOption'))" :filled="model !== ''" prose>
    <template #icon>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" class="kou-caret shrink-0">
        <path d="M3.5 5.25L7 8.75l3.5-3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </template>
    <div class="kou-tree-select">
      <input ref="search" autocomplete="off" :aria-label="t('search')" :placeholder="t('search')" :value="query" class="kou-search" @input="onInput" @keydown="onKeydown" />
      <div ref="tree" class="kou-tree-select-list">
        <KouTree v-if="found.length > 0" :key="query" :label="t('pickOption')" :nodes="found" :selected-id="model" :leaf-only="leafOnly" :default-expanded="expanded" @select="pick" />
        <div v-else class="kou-no-match">{{ t("noMatch") }}</div>
      </div>
    </div>
    <template #footer>
      <KouButton size="sm" variant="ghost" :disabled="model === ''" @click="pick('')">{{ t("clear") }}</KouButton>
    </template>
  </PickerShell>
</template>
