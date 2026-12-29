<script setup lang="ts">
import { computed, ref, useTemplateRef } from "vue";
import { branchIds, checkState, isBranch, toggleChecked, treePath, treeRows, type KouTreeNode, type KouTreeRow } from "@kou-ui/tokens";

const { nodes, defaultExpanded = [], selectedId, leafOnly, onSelect } = defineProps<{
  /** Name for screen readers */
  label: string;
  nodes: readonly KouTreeNode[];
  /** Open at first. The way to the selected node is always open. */
  defaultExpanded?: readonly string[] | "all";
  selectedId?: string;
  /** Only last-level nodes can be selected; the others open and close */
  leafOnly?: boolean;
  /** Listen to @select to make nodes selectable */
  onSelect?: (id: string) => void;
}>();
/** Checked last-level nodes. Binding it shows the checkboxes. */
const checked = defineModel<readonly string[]>("checked");

const root = useTemplateRef("root");
const open = ref<ReadonlySet<string>>(new Set([
  ...(defaultExpanded === "all" ? branchIds(nodes) : defaultExpanded),
  ...(selectedId ? treePath(nodes, selectedId).slice(0, -1).map((node) => node.id) : [])
]));
const focused = ref(selectedId);
const rows = computed(() => {
  const set = new Set(checked.value);
  return treeRows(nodes, open.value).map((row) => ({ ...row, branch: isBranch(row.node), state: checked.value ? checkState(row.node, set) : "none" }));
});
const tabStop = computed(() => rows.value.find((row) => row.node.id === focused.value)?.node.id ?? rows.value[0]?.node.id);

function toggle(id: string) {
  const next = new Set(open.value);
  if (!next.delete(id)) next.add(id);
  open.value = next;
}
function check({ node, disabled }: KouTreeRow) {
  if (checked.value && !disabled) checked.value = toggleChecked(node, checked.value);
}
function activate(row: KouTreeRow) {
  const { node, disabled } = row;
  if (onSelect && !(leafOnly && isBranch(node))) {
    if (!disabled) onSelect(node.id);
  } else if (isBranch(node)) toggle(node.id);
  else check(row);
}
function focus(id: string | undefined) {
  if (id !== undefined) root.value?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
}
function onKeydown(e: KeyboardEvent, row: KouTreeRow, idx: number) {
  const { node, parentId } = row;
  const all = rows.value;
  const isOpen = open.value.has(node.id);
  if (e.key === "ArrowDown") focus(all[idx + 1]?.node.id);
  else if (e.key === "ArrowUp") focus(all[idx - 1]?.node.id);
  else if (e.key === "Home") focus(all[0].node.id);
  else if (e.key === "End") focus(all[all.length - 1].node.id);
  else if (e.key === "ArrowRight") {
    if (isBranch(node)) isOpen ? focus(all[idx + 1]?.node.id) : toggle(node.id);
  } else if (e.key === "ArrowLeft") isBranch(node) && isOpen ? toggle(node.id) : focus(parentId);
  else if (e.key === "Enter") activate(row);
  else if (e.key === " ") checked.value ? check(row) : activate(row);
  else return;
  e.preventDefault();
}
</script>

<template>
  <div ref="root" role="tree" :aria-label="label" :aria-multiselectable="checked ? true : undefined" class="kou-tree">
    <div
      v-for="(row, idx) in rows"
      :key="row.node.id"
      role="treeitem"
      :data-id="row.node.id"
      :aria-level="row.level"
      :aria-posinset="row.position"
      :aria-setsize="row.siblings"
      :aria-expanded="row.branch ? open.has(row.node.id) : undefined"
      :aria-selected="onSelect ? row.node.id === selectedId : undefined"
      :aria-checked="checked ? (row.state === 'some' ? 'mixed' : row.state === 'all') : undefined"
      :aria-disabled="row.disabled || undefined"
      :tabindex="row.node.id === tabStop ? 0 : -1"
      class="kou-tree-row"
      @focus="focused = row.node.id"
      @keydown="onKeydown($event, row, idx)"
      @click="activate(row)"
    >
      <span v-for="i in row.level - 1" :key="i" aria-hidden="true" class="kou-tree-line" />
      <span v-if="row.branch" aria-hidden="true" class="kou-tree-toggle" @click.stop="toggle(row.node.id)">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.5 3l3 3-3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
      </span>
      <span v-else aria-hidden="true" class="kou-tree-toggle" />
      <span v-if="checked" aria-hidden="true" class="kou-tree-check" @click.stop="check(row)"><span class="kou-tick" :data-state="row.state" /></span>
      <span class="flex-1 min-w-0 truncate">{{ row.node.label }}</span>
      <span v-if="row.node.hint" class="kou-tree-hint kou-tabular">{{ row.node.hint }}</span>
    </div>
  </div>
</template>
