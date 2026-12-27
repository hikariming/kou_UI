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
  accentForMode,
  createThemeTokens,
  findAccent,
  getThemeMode,
  getOfficialTheme,
  serializeThemeCss,
  type KouDerivedTokens,
  type KouOfficialThemeId,
  type KouThemeMode,
  type KouThemePreset,
  type KouThemeSeeds
} from "@kou-ui/tokens";

export interface KouThemeContextValue {
  activePresetId: KouOfficialThemeId | "custom";
  mode: KouThemeMode;
  seeds: Required<KouThemeSeeds>;
  tokens: KouDerivedTokens;
  officialThemes: readonly KouThemePreset[];
  setPreset: (id: KouOfficialThemeId) => void;
  /** The chosen accent as it looks in light mode; seeds.accent is the one in use */
  accent: string;
  /** Changes the accent in both modes. Pass the light-mode colour. */
  setAccent: (hex: string) => void;
  /** Switches between the light and dark official theme, keeping accent, layout and radius choices */
  setMode: (mode: KouThemeMode) => void;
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
  storageKey = "kou_ui_theme_seeds_v5",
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

  // Dark mode lightens a custom accent, so the original has to be remembered too
  const accentKey = storageKey ? `${storageKey}_accent` : "";
  const [accent, setAccentBase] = useState<string>(() => {
    if (typeof window !== "undefined" && accentKey) {
      try {
        const saved = window.localStorage.getItem(accentKey);
        if (saved && accentForMode(saved, getThemeMode(seeds)) === seeds.accent) return saved;
      } catch {
        // Fall through to the colour in use
      }
    }
    return findAccent(seeds.accent)?.light ?? seeds.accent;
  });

  useEffect(() => {
    if (typeof window !== "undefined" && storageKey) {
      try {
        window.localStorage.setItem(accentKey, accent);
        window.localStorage.setItem(storageKey, JSON.stringify(seeds));
      } catch {
        // Ignore storage quota errors in restricted sandboxes
      }
    }
  }, [seeds, accent, accentKey, storageKey]);

  const activePresetId = useMemo(() => matchOfficialPreset(seeds), [seeds]);
  const mode = getThemeMode(seeds);
  const tokens = useMemo(() => createThemeTokens(seeds), [seeds]);

  const setPreset = useCallback((id: KouOfficialThemeId) => {
    const next = getOfficialTheme(id).seeds;
    setAccentBase(findAccent(next.accent)?.light ?? next.accent);
    setSeeds({ ...next });
  }, []);

  const setMode = useCallback((next: KouThemeMode) => {
    setSeeds((prev) => ({
      ...getOfficialTheme(next === "dark" ? "kou-dark" : "kou-light").seeds,
      accent: accentForMode(accent, next),
      shellMode: prev.shellMode,
      indicatorMode: prev.indicatorMode,
      radius: prev.radius
    }));
  }, [accent]);

  const setAccent = useCallback((hex: string) => {
    setAccentBase(hex);
    setSeeds((prev) => ({ ...prev, accent: accentForMode(hex, getThemeMode(prev)) }));
  }, []);

  const updateSeeds = useCallback((partial: Partial<KouThemeSeeds>) => {
    if (partial.accent) setAccentBase(findAccent(partial.accent)?.light ?? partial.accent);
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
    // Native checkboxes, date pickers and scrollbars follow color-scheme
    const styleObj: Record<string, string> = {
      colorScheme: mode
    };
    for (const [k, v] of Object.entries(tokens)) {
      styleObj[k] = v;
    }
    return styleObj as CSSProperties;
  }, [tokens, mode]);

  const ctxValue = useMemo<KouThemeContextValue>(
    () => ({
      activePresetId,
      mode,
      seeds,
      tokens,
      officialThemes: KOU_OFFICIAL_THEMES,
      setPreset,
      accent,
      setAccent,
      setMode,
      updateSeeds,
      exportCss
    }),
    [activePresetId, mode, seeds, tokens, accent, setAccent, setPreset, setMode, updateSeeds, exportCss]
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
