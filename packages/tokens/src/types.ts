export type KouShellMode = "inset" | "flush";
export type KouIndicatorMode = "accent" | "ink";
export type KouRadiusScale = "sharp" | "crisp" | "soft";

export type KouThemeMode = "light" | "dark";
export type KouOfficialThemeId = "kou-light" | "kou-dark";

export interface KouThemeSeeds {
  /** Outer shell / sidebar tray background hex (e.g. "#111317") */
  sidebar: string;
  /** Main viewport sheet background hex (e.g. "#ffffff") */
  canvas: string;
  /** Sole primary CTA & data-ink accent hex (e.g. "#b04c06") */
  accent: string;
  /** Floating inset sheet vs flush split layout (default: "inset") */
  shellMode?: KouShellMode;
  /** Active sidebar rail indicator color mode (default: "accent") */
  indicatorMode?: KouIndicatorMode;
  /** Geometric radius scale (default: "crisp" = 6px) */
  radius?: KouRadiusScale;
}

/** One accent colour, tuned separately for light and dark backgrounds. */
export interface KouAccentPreset {
  id: string;
  name: string;
  light: string;
  dark: string;
}

/** One sidebar background. It also fills the frame around the content. */
export interface KouSidebarPreset {
  id: string;
  name: string;
  /** Name in dark mode, for the pale colours that turn dark there */
  nameDark?: string;
  light: string;
  dark: string;
}

export interface KouColorSwatch {
  name: string;
  hex: string;
  group?: string;
}

export interface KouThemePreset {
  id: KouOfficialThemeId;
  mode: KouThemeMode;
  name: string;
  nameEn: string;
  tagline: string;
  seeds: Required<KouThemeSeeds>;
}

export interface KouDerivedTokens {
  "--sh-bg": string;
  "--sh-fg": string;
  "--sh-muted": string;
  "--sh-subtle": string;
  "--sh-surface": string;
  "--sh-hover": string;
  "--sh-active": string;
  "--sh-line": string;
  "--sh-indicator": string;

  "--vp-bg": string;
  "--vp-margin": string;
  "--vp-sheet-radius": string;
  "--vp-shadow": string;
  "--vp-well": string;
  "--vp-hover": string;
  "--vp-raised": string;

  "--shadow-card": string;
  "--shadow-pop": string;
  "--shadow-modal": string;

  "--ink-1": string;
  "--ink-2": string;
  "--ink-3": string;
  "--rule": string;
  "--rule-strong": string;

  "--accent": string;
  "--accent-fg": string;
  "--accent-hover": string;
  "--accent-press": string;
  "--accent-ink": string;
  "--accent-soft": string;
  "--mark-alert": string;

  "--code-bg": string;
  "--code-fg": string;
  "--code-hl": string;

  "--h1": string;
  "--h2": string;
  "--h3": string;
  "--h4": string;
  "--h5": string;

  "--s1": string;
  "--s2": string;
  "--s3": string;
  "--s4": string;
  "--s5": string;

  "--panel-radius": string;
  "--ctrl-radius": string;
  "--chip-radius": string;
  "--heat-radius": string;
}
