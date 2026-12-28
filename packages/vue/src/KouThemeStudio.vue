<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { KOU_ACCENT_SWATCHES, KOU_CANVAS_SWATCHES, KOU_SIDEBAR_SWATCHES } from "@kou-ui/tokens";
import KouButton from "./KouButton.vue";
import KouSegmented from "./KouSegmented.vue";
import SwatchPicker from "./SwatchPicker.vue";
import { useKouTheme } from "./theme.js";
import { useKouLocale } from "./locale.js";

const i18n = useKouLocale();
const { t } = i18n;
const { defaultExpanded = true } = defineProps<{ defaultExpanded?: boolean }>();
const { activePresetId, seeds, officialThemes, setPreset, updateSeeds, exportCss } = useKouTheme();

const expanded = ref(defaultExpanded);
const showCss = ref(false);
const copied = ref(false);
let timer: number | undefined;

function copyCss() {
  void navigator.clipboard?.writeText(exportCss());
  copied.value = true;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => (copied.value = false), 1500);
}
onBeforeUnmount(() => window.clearTimeout(timer));

const SHELLS = computed(() => [
  { value: "inset", label: t("floating") },
  { value: "flush", label: t("flush") }
] as const);
const INDICATORS = computed(() => [
  { value: "accent", label: t("accent") },
  { value: "ink", label: t("blackWhite") }
] as const);
const RADII = computed(() => [
  { value: "sharp", label: t("square") },
  { value: "crisp", label: t("small") },
  { value: "soft", label: t("large") }
] as const);
</script>

<template>
  <section class="p-5 sm:p-6 space-y-6" style="border: 1px solid var(--rule-strong); border-radius: var(--panel-radius); background-color: var(--vp-bg)">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <span class="text-sm font-semibold">{{ t("theme") }}</span>
      <div class="flex items-center gap-2">
        <KouButton size="sm" @click="showCss = !showCss">{{ showCss ? t("hideCss") : t("showCss") }}</KouButton>
        <KouButton variant="ghost" size="sm" @click="expanded = !expanded">{{ expanded ? t("collapse") : t("expand") }}</KouButton>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <button
        v-for="preset in officialThemes"
        :key="preset.id"
        type="button"
        :aria-pressed="activePresetId === preset.id"
        class="p-3 text-left cursor-pointer transition-colors"
        :style="{
          borderRadius: 'var(--panel-radius)',
          backgroundColor: activePresetId === preset.id ? 'var(--vp-well)' : 'transparent',
          border: activePresetId === preset.id ? '1.5px solid var(--ink-1)' : '1px solid var(--rule-strong)'
        }"
        @click="setPreset(preset.id)"
      >
        <span class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold">{{ i18n.nameOf(preset.name) }}</span>
          <span class="inline-flex items-center gap-1">
            <span
              v-for="color in [preset.seeds.sidebar, preset.seeds.canvas, preset.seeds.accent]"
              :key="color"
              class="w-3 h-3 rounded-full border border-black/20"
              :style="{ backgroundColor: color }"
            />
          </span>
        </span>
      </button>
    </div>

    <div v-if="expanded" class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <SwatchPicker :title="t('sidebar')" token-name="--sh-bg" :swatches="KOU_SIDEBAR_SWATCHES" :model-value="seeds.sidebar" @update:model-value="updateSeeds({ sidebar: $event })" />
      <SwatchPicker :title="t('canvas')" token-name="--vp-bg" :swatches="KOU_CANVAS_SWATCHES" :model-value="seeds.canvas" @update:model-value="updateSeeds({ canvas: $event })" />
      <SwatchPicker :title="t('accent')" token-name="--accent" :swatches="KOU_ACCENT_SWATCHES" :model-value="seeds.accent" @update:model-value="updateSeeds({ accent: $event })" />
      <div class="md:col-span-3 pt-6 flex flex-wrap gap-x-10 gap-y-3 text-xs" style="border-top: 1px solid var(--rule)">
        <div class="flex flex-wrap items-center gap-3">
          <span style="color: var(--ink-2)">{{ t("canvas") }}</span>
          <KouSegmented :options="SHELLS" :model-value="seeds.shellMode" @update:model-value="updateSeeds({ shellMode: $event })" />
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <span style="color: var(--ink-2)">{{ t("indicator") }}</span>
          <KouSegmented :options="INDICATORS" :model-value="seeds.indicatorMode" @update:model-value="updateSeeds({ indicatorMode: $event })" />
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <span style="color: var(--ink-2)">{{ t("radius") }}</span>
          <KouSegmented :options="RADII" :model-value="seeds.radius" @update:model-value="updateSeeds({ radius: $event })" />
        </div>
      </div>
    </div>

    <div v-if="showCss" class="space-y-2 pt-1">
      <div class="flex items-center justify-between text-xs">
        <span style="color: var(--ink-2)">{{ t("pasteCss") }}</span>
        <KouButton variant="primary" size="sm" @click="copyCss">{{ copied ? t("copied") : t("copyCss") }}</KouButton>
      </div>
      <pre class="kou-code p-3.5 font-mono text-xs overflow-x-auto leading-relaxed">{{ exportCss() }}</pre>
    </div>
  </section>
</template>
