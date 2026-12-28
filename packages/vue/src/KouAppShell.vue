<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from "vue";
import KouDrawer from "./KouDrawer.vue";
import KouMenu from "./KouMenu.vue";
import KouSidebar from "./KouSidebar.vue";
import SidebarBrand from "./SidebarBrand.vue";
import type { KouSidebarOptions } from "./types.js";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { pageKey, defaultCollapsed = false, onOpenCommand } = defineProps<{
  sidebar: KouSidebarOptions;
  defaultCollapsed?: boolean;
  /** When this changes, the content scrolls back to the top */
  pageKey?: string;
  /** Listen to @open-command to show the search button */
  onOpenCommand?: () => void;
}>();
/** Optional: v-model:collapsed controls the sidebar from outside */
const controlled = defineModel<boolean | undefined>("collapsed", { default: undefined });
const emit = defineEmits<{ select: [id: string]; selectWorkspace: [id: string] }>();
defineSlots<{
  default?: () => unknown;
  brandMark?: () => unknown;
  brandAction?: () => unknown;
  sidebarFooter?: () => unknown;
  /** Replaces the sidebar on wide screens with a bar across the top */
  topBar?: () => unknown;
  /** Controls shown next to the menu button on small screens */
  mobileActions?: () => unknown;
}>();

const inner = ref(defaultCollapsed);
const collapsed = computed(() => controlled.value ?? inner.value);
const menuOpen = ref(false);
const sheet = useTemplateRef("sheet");

function toggle() {
  const next = !collapsed.value;
  inner.value = next;
  controlled.value = next;
}
function search() {
  menuOpen.value = false;
  onOpenCommand?.();
}
function select(id: string) {
  menuOpen.value = false;
  emit("select", id);
}
watch(
  () => pageKey,
  () => {
    sheet.value?.scrollTo({ top: 0 });
    menuOpen.value = false;
  },
  { flush: "post" }
);
</script>

<template>
  <div class="kou-shell h-dvh flex flex-col" :class="{ 'lg:flex-row': !$slots.topBar }">
    <div class="lg:hidden shrink-0 h-13 px-4 flex items-center gap-1">
      <SidebarBrand :name="sidebar.brandName ?? 'kou_UI'" :href="sidebar.brandHref">
        <template v-if="$slots.brandMark" #default><slot name="brandMark" /></template>
      </SidebarBrand>
      <div class="ml-auto flex items-center gap-1">
        <slot name="mobileActions" />
        <button type="button" :aria-label="t('openMenu')" class="kou-menu-item kou-touch w-9 h-9 flex items-center justify-center cursor-pointer" @click="menuOpen = true">
          <svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true">
            <path d="M2.5 5h11M2.5 11h11" />
          </svg>
        </button>
      </div>
    </div>
    <div class="hidden lg:block shrink-0">
      <slot v-if="$slots.topBar" name="topBar" />
      <KouSidebar
        v-else
        v-bind="sidebar"
        :collapsed="collapsed"
        :on-open-command="onOpenCommand"
        @toggle-collapsed="toggle"
        @select="select"
        @select-workspace="emit('selectWorkspace', $event)"
      >
        <template v-if="$slots.brandMark" #brandMark><slot name="brandMark" /></template>
        <template v-if="$slots.brandAction" #brandAction><slot name="brandAction" /></template>
        <template v-if="$slots.sidebarFooter" #footer><slot name="sidebarFooter" /></template>
      </KouSidebar>
    </div>
    <main ref="sheet" class="kou-viewport flex-1 min-w-0 min-h-0 overflow-y-auto" :class="{ 'is-under-bar': $slots.topBar }">
      <slot />
    </main>
    <KouDrawer v-model:open="menuOpen" :title="t('menu')" tone="tray">
      <button v-if="onOpenCommand" type="button" class="kou-side-search kou-touch w-full h-10 px-3 flex items-center gap-2.5 text-sm cursor-pointer" @click="search">
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" />
          <path d="M10.5 10.5l3 3" />
        </svg>
        {{ sidebar.searchPlaceholder ?? t("search") }}
      </button>
      <KouMenu :label="sidebar.navLabel ?? t('navigation')" :items="sidebar.items" :active-id="sidebar.activeId" @select="select" />
    </KouDrawer>
  </div>
</template>
