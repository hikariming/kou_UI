<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { KouContent } from "./content.js";
import type { KouMenuItem } from "./types.js";

const { items, activeId, collapsed = false } = defineProps<{
  /** Name for screen readers */
  label: string;
  items: readonly KouMenuItem[];
  activeId: string;
  /** Icons only. Picking an item with children opens its first page. */
  collapsed?: boolean;
}>();
const emit = defineEmits<{ select: [id: string] }>();

const activeParent = computed(() => items.find((item) => item.children?.some((child) => child.id === activeId))?.id);
const toggled = ref<Record<string, boolean>>({});

// Landing on a page reveals it, and its parent closes again once you leave
watch(
  () => activeId,
  () => {
    if (activeParent.value) delete toggled.value[activeParent.value];
  },
  { flush: "sync" }
);

const rows = computed(() =>
  items.map((item, idx) => {
    const inside = item.id === activeParent.value;
    return {
      item,
      inside,
      open: !collapsed && Boolean(item.children) && (toggled.value[item.id] ?? inside),
      current: item.id === activeId || (collapsed && inside),
      startsGroup: item.group !== undefined && item.group !== items[idx - 1]?.group
    };
  })
);

function choose(item: KouMenuItem, open: boolean) {
  if (item.href) return;
  if (!item.children) emit("select", item.id);
  else if (collapsed) emit("select", item.children[0].id);
  else toggled.value[item.id] = !open;
}
</script>

<template>
  <nav :aria-label="label" class="kou-menu text-xs">
    <template v-for="({ item, inside, open, current, startsGroup }, idx) in rows" :key="item.id">
      <template v-if="startsGroup">
        <div
          v-if="!collapsed"
          class="px-2.5 pb-1.5"
          :class="{ 'mt-3.5 pt-3.5': idx > 0 }"
          :style="{ color: 'var(--sh-subtle)', borderTop: idx > 0 ? '1px solid var(--sh-line)' : undefined }"
        >
          {{ item.group }}
        </div>
        <div v-else-if="idx > 0" class="my-2.5 mx-2 h-px" style="background-color: var(--sh-line)" />
      </template>
      <component
        :is="item.href ? 'a' : 'button'"
        :type="item.href ? undefined : 'button'"
        :href="item.href"
        :title="collapsed ? item.label : undefined"
        :aria-label="collapsed ? item.label : undefined"
        :aria-current="current ? 'page' : undefined"
        :aria-expanded="item.children && !collapsed ? open : undefined"
        class="kou-nav-item w-full px-2.5 flex items-center gap-2.5 text-left cursor-pointer"
        :class="{ 'is-open': inside, 'justify-center': collapsed }"
        @click="choose(item, open)"
      >
        <span v-if="item.icon" class="shrink-0"><KouContent :value="item.icon" :size="14" /></span>
        <template v-if="!collapsed">
          <span class="flex-1 truncate">{{ item.label }}</span>
          <span v-if="item.badge !== undefined" class="kou-tabular" style="color: var(--sh-subtle)">{{ item.badge }}</span>
          <svg
            v-if="item.children"
            width="10"
            height="10"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            aria-hidden="true"
            class="shrink-0 opacity-60"
            :style="{ transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s ease' }"
          >
            <path d="M4.5 2.5L8 6l-3.5 3.5" />
          </svg>
        </template>
      </component>
      <div v-if="open" class="kou-nav-sub">
        <button
          v-for="child in item.children"
          :key="child.id"
          type="button"
          :aria-current="child.id === activeId ? 'page' : undefined"
          class="kou-nav-item w-full px-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
          @click="emit('select', child.id)"
        >
          <span class="truncate">{{ child.label }}</span>
          <span v-if="child.badge !== undefined" class="kou-tabular" style="color: var(--sh-subtle)">{{ child.badge }}</span>
        </button>
      </div>
    </template>
  </nav>
</template>
