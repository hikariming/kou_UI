<script setup lang="ts">
import { ref } from "vue";
import { KouContent } from "./content.js";
import KouButton from "./KouButton.vue";
import type { KouCollapseItem } from "./types.js";

const { defaultOpenId } = defineProps<{ items: readonly KouCollapseItem[]; defaultOpenId?: string }>();
defineSlots<{ default?: (props: { item: KouCollapseItem }) => unknown }>();
const openId = ref(defaultOpenId);
</script>

<template>
  <div class="text-[13px]" style="border-top: 1px solid var(--rule)">
    <div v-for="item in items" :key="item.id" style="border-bottom: 1px solid var(--rule)">
      <KouButton
        variant="ghost"
        :aria-expanded="item.id === openId"
        class="w-full !justify-between !px-1 !py-3 flex-row-reverse !text-[var(--ink-1)]"
        @click="openId = item.id === openId ? undefined : item.id"
      >
        <template #icon><span aria-hidden="true">{{ item.id === openId ? "−" : "+" }}</span></template>
        {{ item.title }}
      </KouButton>
      <div v-if="item.id === openId" class="px-1 pb-4" style="color: var(--ink-2)">
        <slot :item="item"><KouContent :value="item.content" /></slot>
      </div>
    </div>
  </div>
</template>
