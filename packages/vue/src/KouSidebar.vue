<script setup lang="ts">
import KouKbd from "./KouKbd.vue";
import KouMenu from "./KouMenu.vue";
import KouProgressRing from "./KouProgressRing.vue";
import SidebarBrand from "./SidebarBrand.vue";
import type { KouSidebarOptions } from "./types.js";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
interface Props extends KouSidebarOptions {
  collapsed?: boolean;
  /** Listen to @open-command to show the search button */
  onOpenCommand?: () => void;
  /** Listen to @toggle-collapsed to show the collapse button */
  onToggleCollapsed?: () => void;
}
const {
  brandName = "kou_UI",
  navLabel,
  workspacesLabel,
  workspaces = [],
  searchPlaceholder,
  collapsed = false
} = defineProps<Props>();
const emit = defineEmits<{ select: [id: string]; selectWorkspace: [id: string] }>();
defineSlots<{
  /** Logo inside the small square */
  brandMark?: () => unknown;
  /** Small control next to the brand, such as notifications */
  brandAction?: () => unknown;
  /** Bottom area, for the account or theme controls */
  footer?: () => unknown;
}>();
</script>

<template>
  <aside class="h-full shrink-0 flex flex-col text-xs" :style="{ width: collapsed ? '60px' : '232px', color: 'var(--sh-fg)' }">
    <div class="shrink-0 px-3 pt-3.5" :class="collapsed ? 'flex flex-col items-center gap-3' : 'space-y-3.5'">
      <div :class="collapsed ? 'contents' : 'pl-1.5 flex items-center justify-between gap-2'">
        <SidebarBrand :name="brandName" :href="brandHref" :compact="collapsed">
          <template v-if="$slots.brandMark" #default><slot name="brandMark" /></template>
        </SidebarBrand>
        <div class="flex items-center gap-0.5" :class="{ 'flex-col': collapsed }">
          <slot name="brandAction" />
          <button
            v-if="onToggleCollapsed"
            type="button"
            :aria-label="collapsed ? t('expandSidebar') : t('collapseSidebar')"
            :title="collapsed ? t('expandSidebar') : t('collapseSidebar')"
            class="kou-menu-item w-6 h-6 shrink-0 flex items-center justify-center cursor-pointer"
            @click="onToggleCollapsed()"
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
              <rect x="2" y="2.5" width="12" height="11" rx="2" />
              <path d="M6 2.5v11" />
            </svg>
          </button>
        </div>
      </div>
      <button
        v-if="onOpenCommand"
        type="button"
        :aria-label="searchPlaceholder ?? t('search')"
        :title="`${searchPlaceholder ?? t('search')} ⌘K`"
        class="kou-side-search h-8 flex items-center gap-2 cursor-pointer"
        :class="collapsed ? 'w-8 justify-center' : 'w-full px-2.5'"
        @click="onOpenCommand()"
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5l3 3" />
        </svg>
        <template v-if="!collapsed">
          <span class="flex-1 text-left truncate">{{ searchPlaceholder ?? t("search") }}</span>
          <KouKbd tone="sidebar">⌘K</KouKbd>
        </template>
      </button>
    </div>

    <div class="kou-side-scroll flex-1 min-h-0 overflow-y-auto px-3 py-3.5">
      <KouMenu :label="navLabel ?? t('navigation')" :items="items" :active-id="activeId" :collapsed="collapsed" @select="emit('select', $event)" />
      <div v-if="workspaces.length > 0" class="mt-3.5 pt-3.5" style="border-top: 1px solid var(--sh-line)">
        <div v-if="!collapsed" class="px-2.5 pb-1.5 flex justify-between" style="color: var(--sh-subtle)">
          {{ workspacesLabel ?? t("workspaces") }}
          <span class="kou-tabular">{{ workspaces.length }}</span>
        </div>
        <button
          v-for="ws in workspaces"
          :key="ws.id"
          type="button"
          :title="`${ws.name} ${ws.score}`"
          class="kou-nav-item w-full px-2.5 flex items-center gap-2.5 cursor-pointer text-left"
          :class="{ 'justify-center': collapsed }"
          @click="emit('selectWorkspace', ws.id)"
        >
          <KouProgressRing :value="ws.score" :size="13" :stroke-width="1.5" tone="sidebar" />
          <template v-if="!collapsed">
            <span class="flex-1 truncate font-mono">{{ ws.name }}</span>
            <span class="kou-tabular" style="color: var(--sh-subtle)">{{ ws.score }}</span>
          </template>
        </button>
      </div>
    </div>

    <div v-if="$slots.footer" class="shrink-0 mx-3 py-2.5" style="border-top: 1px solid var(--sh-line)"><slot name="footer" /></div>
  </aside>
</template>
