<script setup lang="ts">
import { computed, provide, type StyleValue } from "vue";
import { provideKouLocale } from "./locale.js";
import { DEFAULT_THEME, KOU_THEME_KEY, createKouTheme } from "./theme.js";
import type { KouThemeProviderProps } from "./types.js";

const { defaultTheme = DEFAULT_THEME, defaultSeeds, locale, storageKey = "kou_ui_theme_seeds_v6" } = defineProps<KouThemeProviderProps>();

const theme = createKouTheme({ defaultTheme, defaultSeeds, storageKey });
provide(KOU_THEME_KEY, theme);
provideKouLocale(() => locale);

const { activePresetId, mode, tokens } = theme;
// Native controls and scrollbars follow color-scheme
const vars = computed(() => ({ colorScheme: mode.value, ...tokens.value }) as StyleValue);
</script>

<template>
  <div class="kou-root" :data-kou-theme="activePresetId" :style="vars">
    <slot />
  </div>
</template>
