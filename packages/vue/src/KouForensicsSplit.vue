<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import KouButton from "./KouButton.vue";
import KouChip from "./KouChip.vue";
import KouProgressRing from "./KouProgressRing.vue";
import type { KouForensicsItem } from "./types.js";
import { useKouLocale } from "./locale.js";

const { t } = useKouLocale();
const { items, queueTitle, columnHint, copyActionLabel, onCopyPrompt } = defineProps<{
  queueTitle?: string;
  columnHint?: string;
  items: readonly KouForensicsItem[];
  copyActionLabel?: string;
  /** Listen to @copy-prompt to replace the built-in copying */
  onCopyPrompt?: (item: KouForensicsItem) => void;
}>();

const selected = ref(0);
const copied = ref(false);
const active = computed(() => items[selected.value] ?? items[0]);
let timer: number | undefined;

function copy(item: KouForensicsItem) {
  if (onCopyPrompt) onCopyPrompt(item);
  else void navigator.clipboard?.writeText(t("fixPrompt", { location: item.fileLocation, advice: item.advice }));
  copied.value = true;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => (copied.value = false), 1400);
}
onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <section class="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
    <div class="xl:col-span-7 min-w-0">
      <div class="flex items-center justify-between pb-2.5 text-xs" style="border-bottom: 1px solid var(--rule-strong)">
        <span class="font-semibold">{{ queueTitle ?? t("queueTitle") }}</span>
        <span class="font-mono" style="color: var(--ink-3)">{{ columnHint ?? t("queueHint") }}</span>
      </div>
      <div
        v-for="(item, idx) in items"
        :key="item.id"
        role="button"
        tabindex="0"
        :aria-pressed="idx === selected"
        class="kou-row py-3 px-2.5 -mx-2.5 flex flex-wrap items-center justify-between gap-3 cursor-pointer outline-none"
        :class="{ 'is-selected': idx === selected }"
        @click="selected = idx"
        @keydown.enter.prevent="selected = idx"
        @keydown.space.prevent="selected = idx"
      >
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <KouProgressRing :value="item.score" />
          <span class="font-mono text-xs shrink-0" style="color: var(--ink-3)">{{ item.id }}</span>
          <span class="text-xs truncate" :class="idx === selected ? 'font-semibold' : 'font-medium'">{{ item.title }}</span>
        </div>
        <div class="flex items-center gap-2.5 shrink-0 text-xs font-mono">
          <KouChip mono :alert-dot="item.score < 35">{{ t("score", { score: item.score }) }}</KouChip>
          <span class="kou-tabular" style="color: var(--ink-3)">{{ item.scaleMeta }}</span>
          <span style="color: var(--ink-2)">{{ item.owner }}</span>
        </div>
      </div>
    </div>

    <div v-if="active" class="xl:col-span-5 kou-well p-5 space-y-3.5 min-w-0">
      <div class="flex items-center justify-between gap-2 text-xs">
        <div class="flex items-center gap-2 min-w-0">
          <span class="font-mono" style="color: var(--ink-3)">{{ active.id }}</span>
          <span class="font-semibold truncate">{{ active.inspectorTitle }}</span>
        </div>
        <span class="font-mono shrink-0" style="color: var(--ink-2)">{{ active.owner }} · {{ active.date.slice(5) }}</span>
      </div>
      <div class="font-mono text-xs truncate" style="color: var(--ink-2)">{{ active.fileLocation }}</div>
      <div class="kou-code p-3.5 font-mono text-xs leading-6 overflow-x-auto">
        <div
          v-for="line in active.lines"
          :key="line.lineNumber"
          :style="line.highlighted ? { backgroundColor: 'var(--code-hl)', margin: '0 -14px', padding: '0 14px', borderLeft: '2px solid var(--mark-alert)' } : undefined"
        >
          <span class="mr-3 select-none" :class="line.highlighted ? 'opacity-60' : 'opacity-40'">{{ line.lineNumber }}</span>
          <span>{{ line.content }}</span>
        </div>
      </div>
      <div class="flex items-center justify-between gap-3 text-xs pt-1">
        <span style="color: var(--ink-2)">{{ active.advice }}</span>
        <KouButton variant="link" class="shrink-0" @click="copy(active)">{{ copied ? t("copied") : (copyActionLabel ?? t("copyPrompt")) }}</KouButton>
      </div>
    </div>
  </section>
</template>
