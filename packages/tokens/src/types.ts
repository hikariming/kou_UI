export type KouShellMode = "inset" | "flush";
export type KouIndicatorMode = "accent" | "ink";
export type KouRadiusScale = "sharp" | "crisp" | "soft";

export type KouOfficialThemeId =
  | "kyoto-vermilion"
  | "imperial-prussian"
  | "graphite-amber";

export interface KouThemeSeeds {
  /** Outer shell / sidebar tray background hex (e.g. "#111317") */
  sidebar: string;
  /** Main viewport sheet background hex (e.g. "#ffffff") */
  canvas: string;
  /** Sole primary CTA & data-ink accent hex (e.g. "#b83b2a") */
  accent: string;
  /** Floating inset sheet vs flush split layout (default: "inset") */
  shellMode?: KouShellMode;
  /** Active sidebar rail indicator color mode (default: "accent") */
  indicatorMode?: KouIndicatorMode;
  /** Geometric radius scale (default: "crisp" = 6px) */
  radius?: KouRadiusScale;
}

export interface KouColorSwatch {
  name: string;
  hex: string;
  group?: string;
}

export interface KouThemePreset {
  id: KouOfficialThemeId;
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

  "--ink-1": string;
  "--ink-2": string;
  "--ink-3": string;
  "--rule": string;
  "--rule-strong": string;

  "--accent": string;
  "--accent-fg": string;
  "--mark-alert": string;

  "--code-bg": string;
  "--code-fg": string;
  "--code-hl": string;

  "--h1": string;
  "--h2": string;
  "--h3": string;
  "--h4": string;
  "--h5": string;

  "--panel-radius": string;
  "--ctrl-radius": string;
  "--chip-radius": string;
  "--heat-radius": string;
}
