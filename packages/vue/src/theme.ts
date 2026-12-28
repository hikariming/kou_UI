import { computed, inject, ref, watch, type ComputedRef, type InjectionKey } from "vue";
import {
  KOU_DEFAULT_THEME_ID,
  KOU_OFFICIAL_THEMES,
  accentForMode,
  createThemeTokens,
  findAccent,
  findSidebar,
  getOfficialTheme,
  getThemeMode,
  serializeThemeCss,
  sidebarForMode,
  type KouDerivedTokens,
  type KouOfficialThemeId,
  type KouThemeMode,
  type KouThemePreset,
  type KouThemeSeeds
} from "@kou-ui/tokens";
import type { KouThemeProviderProps } from "./types.js";

type Seeds = Required<KouThemeSeeds>;

export interface KouTheme {
  activePresetId: ComputedRef<KouOfficialThemeId | "custom">;
  mode: ComputedRef<KouThemeMode>;
  seeds: ComputedRef<Seeds>;
  tokens: ComputedRef<KouDerivedTokens>;
  officialThemes: readonly KouThemePreset[];
  setPreset: (id: KouOfficialThemeId) => void;
  /** The chosen accent as it looks in light mode; seeds.accent is the one in use */
  accent: ComputedRef<string>;
  /** Changes the accent in both modes. Pass the light-mode colour. */
  setAccent: (hex: string) => void;
  /** The chosen sidebar background as it looks in light mode; seeds.sidebar is the one in use */
  sidebar: ComputedRef<string>;
  /** Changes the sidebar and frame background in both modes. Pass the light-mode colour. */
  setSidebar: (hex: string) => void;
  /** Switches between light and dark, keeping accent, sidebar, layout and radius choices */
  setMode: (mode: KouThemeMode) => void;
  updateSeeds: (partial: Partial<KouThemeSeeds>) => void;
  exportCss: (selector?: string) => string;
}

export const KOU_THEME_KEY: InjectionKey<KouTheme> = Symbol("kou-theme");

function completeSeeds(id: KouOfficialThemeId, overrides: Partial<KouThemeSeeds> = {}): Seeds {
  const base = getOfficialTheme(id).seeds;
  return {
    sidebar: overrides.sidebar ?? base.sidebar,
    canvas: overrides.canvas ?? base.canvas,
    accent: overrides.accent ?? base.accent,
    shellMode: overrides.shellMode ?? base.shellMode,
    indicatorMode: overrides.indicatorMode ?? base.indicatorMode,
    radius: overrides.radius ?? base.radius
  };
}

const same = (a: Seeds, b: Seeds) =>
  a.sidebar.toLowerCase() === b.sidebar.toLowerCase() &&
  a.canvas.toLowerCase() === b.canvas.toLowerCase() &&
  a.accent.toLowerCase() === b.accent.toLowerCase() &&
  a.shellMode === b.shellMode &&
  a.indicatorMode === b.indicatorMode &&
  a.radius === b.radius;

/** localStorage can be missing (server) or blocked (private windows) */
function read(key: string): string | null {
  if (typeof window === "undefined" || key === "") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  if (typeof window === "undefined" || key === "") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The choice simply is not remembered
  }
}

function savedSeeds(key: string): Partial<KouThemeSeeds> | null {
  try {
    const parsed = JSON.parse(read(key) ?? "null") as Partial<KouThemeSeeds> | null;
    return parsed?.sidebar && parsed.canvas && parsed.accent ? parsed : null;
  } catch {
    return null;
  }
}

export function createKouTheme(options: Required<Omit<KouThemeProviderProps, "defaultSeeds" | "locale">> & Pick<KouThemeProviderProps, "defaultSeeds">): KouTheme {
  const { defaultTheme, defaultSeeds, storageKey } = options;
  const accentKey = storageKey === "" ? "" : `${storageKey}_accent`;
  const sidebarKey = storageKey === "" ? "" : `${storageKey}_sidebar`;
  const seeds = ref<Seeds>(completeSeeds(defaultTheme, savedSeeds(storageKey) ?? defaultSeeds));

  // Each mode has its own version of these colours, so the originals have to be remembered too
  const saved = read(accentKey);
  const accent = ref(
    saved && accentForMode(saved, getThemeMode(seeds.value)) === seeds.value.accent
      ? saved
      : (findAccent(seeds.value.accent)?.light ?? seeds.value.accent)
  );

  const savedSidebar = read(sidebarKey);
  const sidebar = ref(
    savedSidebar && sidebarForMode(savedSidebar, getThemeMode(seeds.value)) === seeds.value.sidebar
      ? savedSidebar
      : (findSidebar(seeds.value.sidebar)?.light ?? seeds.value.sidebar)
  );

  watch(
    [seeds, accent, sidebar],
    () => {
      write(accentKey, accent.value);
      write(sidebarKey, sidebar.value);
      write(storageKey, JSON.stringify(seeds.value));
    },
    { immediate: true }
  );

  const activePresetId = computed(() => KOU_OFFICIAL_THEMES.find((preset) => same(preset.seeds, seeds.value))?.id ?? "custom");
  const mode = computed(() => getThemeMode(seeds.value));

  return {
    activePresetId,
    mode,
    seeds: computed(() => seeds.value),
    tokens: computed(() => createThemeTokens(seeds.value)),
    officialThemes: KOU_OFFICIAL_THEMES,
    accent: computed(() => accent.value),
    sidebar: computed(() => sidebar.value),
    setPreset(id) {
      const next = getOfficialTheme(id).seeds;
      accent.value = findAccent(next.accent)?.light ?? next.accent;
      sidebar.value = findSidebar(next.sidebar)?.light ?? next.sidebar;
      seeds.value = { ...next };
    },
    setAccent(hex) {
      accent.value = hex;
      seeds.value = { ...seeds.value, accent: accentForMode(hex, mode.value) };
    },
    setSidebar(hex) {
      sidebar.value = hex;
      seeds.value = { ...seeds.value, sidebar: sidebarForMode(hex, mode.value) };
    },
    setMode(next) {
      const { shellMode, indicatorMode, radius } = seeds.value;
      seeds.value = {
        ...getOfficialTheme(next === "dark" ? "kou-dark" : "kou-light").seeds,
        accent: accentForMode(accent.value, next),
        sidebar: sidebarForMode(sidebar.value, next),
        shellMode,
        indicatorMode,
        radius
      };
    },
    updateSeeds(partial) {
      if (partial.accent) accent.value = findAccent(partial.accent)?.light ?? partial.accent;
      if (partial.sidebar) sidebar.value = findSidebar(partial.sidebar)?.light ?? partial.sidebar;
      seeds.value = { ...seeds.value, ...partial };
    },
    exportCss: (selector = `[data-kou-theme="${activePresetId.value}"]`) => serializeThemeCss(selector, seeds.value)
  };
}

export const DEFAULT_THEME = KOU_DEFAULT_THEME_ID;

/** The theme of the nearest KouThemeProvider. Call it in setup(). */
export function useKouTheme(): KouTheme {
  const theme = inject(KOU_THEME_KEY, null);
  if (!theme) throw new Error("useKouTheme() must be used inside <KouThemeProvider>.");
  return theme;
}
