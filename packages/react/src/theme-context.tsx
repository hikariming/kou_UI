import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode
} from "react";
import {
  KOU_DEFAULT_THEME_ID,
  KOU_OFFICIAL_THEMES,
  createThemeTokens,
  getOfficialTheme,
  serializeThemeCss,
  type KouDerivedTokens,
  type KouOfficialThemeId,
  type KouThemePreset,
  type KouThemeSeeds
} from "@kou-ui/tokens";

export interface KouThemeContextValue {
  activePresetId: KouOfficialThemeId | "custom";
  seeds: Required<KouThemeSeeds>;
  tokens: KouDerivedTokens;
  officialThemes: readonly KouThemePreset[];
  setPreset: (id: KouOfficialThemeId) => void;
  updateSeeds: (partial: Partial<KouThemeSeeds>) => void;
  exportCss: (selector?: string) => string;
}

const KouThemeContext = createContext<KouThemeContextValue | null>(null);

export interface KouThemeProviderProps {
  defaultTheme?: KouOfficialThemeId;
  defaultSeeds?: Partial<KouThemeSeeds>;
  storageKey?: string;
  className?: string;
  children: ReactNode;
}

function resolveCompleteSeeds(
  presetId: KouOfficialThemeId,
  overrides?: Partial<KouThemeSeeds>
): Required<KouThemeSeeds> {
  const base = getOfficialTheme(presetId).seeds;
  return {
    sidebar: overrides?.sidebar ?? base.sidebar,
    canvas: overrides?.canvas ?? base.canvas,
    accent: overrides?.accent ?? base.accent,
    shellMode: overrides?.shellMode ?? base.shellMode,
    indicatorMode: overrides?.indicatorMode ?? base.indicatorMode,
    radius: overrides?.radius ?? base.radius
  };
}

function matchOfficialPreset(seeds: Required<KouThemeSeeds>): KouOfficialThemeId | "custom" {
  for (const preset of KOU_OFFICIAL_THEMES) {
    const s = preset.seeds;
    if (
      s.sidebar.toLowerCase() === seeds.sidebar.toLowerCase() &&
      s.canvas.toLowerCase() === seeds.canvas.toLowerCase() &&
      s.accent.toLowerCase() === seeds.accent.toLowerCase() &&
      s.shellMode === seeds.shellMode &&
      s.indicatorMode === seeds.indicatorMode &&
      s.radius === seeds.radius
    ) {
      return preset.id;
    }
  }
  return "custom";
}

export function KouThemeProvider({
  defaultTheme = KOU_DEFAULT_THEME_ID,
  defaultSeeds,
  storageKey = "kou_ui_theme_seeds_v1",
  className = "",
  children
}: KouThemeProviderProps) {
  const [seeds, setSeeds] = useState<Required<KouThemeSeeds>>(() => {
    if (typeof window !== "undefined" && storageKey) {
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<KouThemeSeeds>;
          if (parsed.sidebar && parsed.canvas && parsed.accent) {
            return resolveCompleteSeeds(defaultTheme, parsed);
          }
        }
      } catch {
        // Fall back to default preset when storage is unavailable or malformed
      }
    }
    return resolveCompleteSeeds(defaultTheme, defaultSeeds);
  });

  useEffect(() => {
    if (typeof window !== "undefined" && storageKey) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(seeds));
      } catch {
        // Ignore storage quota errors in restricted sandboxes
      }
    }
  }, [seeds, storageKey]);

  const activePresetId = useMemo(() => matchOfficialPreset(seeds), [seeds]);
  const tokens = useMemo(() => createThemeTokens(seeds), [seeds]);

  const setPreset = useCallback((id: KouOfficialThemeId) => {
    setSeeds({ ...getOfficialTheme(id).seeds });
  }, []);

  const updateSeeds = useCallback((partial: Partial<KouThemeSeeds>) => {
    setSeeds((prev) => ({
      sidebar: partial.sidebar ?? prev.sidebar,
      canvas: partial.canvas ?? prev.canvas,
      accent: partial.accent ?? prev.accent,
      shellMode: partial.shellMode ?? prev.shellMode,
      indicatorMode: partial.indicatorMode ?? prev.indicatorMode,
      radius: partial.radius ?? prev.radius
    }));
  }, []);

  const exportCss = useCallback(
    (selector = `[data-kou-theme="${activePresetId}"]`) => serializeThemeCss(selector, seeds),
    [activePresetId, seeds]
  );

  const inlineVars = useMemo(() => {
    const styleObj: Record<string, string> = {};
    for (const [k, v] of Object.entries(tokens)) {
      styleObj[k] = v;
    }
    return styleObj as CSSProperties;
  }, [tokens]);

  const ctxValue = useMemo<KouThemeContextValue>(
    () => ({
      activePresetId,
      seeds,
      tokens,
      officialThemes: KOU_OFFICIAL_THEMES,
      setPreset,
      updateSeeds,
      exportCss
    }),
    [activePresetId, seeds, tokens, setPreset, updateSeeds, exportCss]
  );

  return (
    <KouThemeContext.Provider value={ctxValue}>
      <div
        data-kou-theme={activePresetId}
        style={inlineVars}
        className={`kou-root ${className}`.trim()}
      >
        {children}
      </div>
    </KouThemeContext.Provider>
  );
}

export function useKouTheme(): KouThemeContextValue {
  const ctx = useContext(KouThemeContext);
  if (!ctx) {
    throw new Error("useKouTheme() must be used inside <KouThemeProvider>.");
  }
  return ctx;
}
