import { getContrastRatio, getRelativeLuminance, hexToOklch, normalizeHex, oklchToHex } from "./color-math.js";
import type { KouAccentPreset, KouColorSwatch, KouOfficialThemeId, KouSidebarPreset, KouThemeMode, KouThemePreset } from "./types.js";

/** One official theme in two modes. */
export const KOU_OFFICIAL_THEMES: readonly KouThemePreset[] = [
  {
    id: "kou-light",
    mode: "light",
    name: "亮色",
    nameEn: "Light",
    tagline: "默认主题。白色内容区，近黑底框，橙色主题色。",
    seeds: {
      sidebar: "#111317",
      canvas: "#ffffff",
      accent: "#b04c06",
      shellMode: "inset",
      indicatorMode: "ink",
      radius: "crisp"
    }
  },
  {
    id: "kou-dark",
    mode: "dark",
    name: "暗色",
    nameEn: "Dark",
    tagline: "深灰内容区，橙色主题色，适合夜间和暗光环境。",
    seeds: {
      sidebar: "#08090b",
      canvas: "#17181c",
      accent: "#ee9550",
      shellMode: "inset",
      indicatorMode: "ink",
      radius: "crisp"
    }
  }
] as const;

export const KOU_DEFAULT_THEME_ID: KouOfficialThemeId = "kou-light";

export function getOfficialTheme(id: KouOfficialThemeId): KouThemePreset {
  const found = KOU_OFFICIAL_THEMES.find((preset) => preset.id === id);
  return found ?? KOU_OFFICIAL_THEMES[0];
}

/** Accent colours to choose from. The first one is the default. */
export const KOU_ACCENTS: readonly KouAccentPreset[] = [
  { id: "orange", name: "橙色", light: "#b04c06", dark: "#ee9550" },
  { id: "steel", name: "钢青", light: "#1f5573", dark: "#5a9cc2" },
  { id: "indigo", name: "深蓝", light: "#1b3f8b", dark: "#5584e0" },
  { id: "blue", name: "亮蓝", light: "#2457e6", dark: "#6a94ff" },
  { id: "green", name: "绿色", light: "#0b7350", dark: "#35b085" },
  { id: "violet", name: "紫色", light: "#5a41cf", dark: "#9583f5" },
  { id: "red", name: "红色", light: "#bf3324", dark: "#f0796a" },
  { id: "ink", name: "黑色", light: "#22252b", dark: "#dfe2e8" }
] as const;

/** The preset a colour belongs to, in either mode */
export function findAccent(hex: string): KouAccentPreset | undefined {
  const value = normalizeHex(hex);
  return KOU_ACCENTS.find((accent) => accent.light === value || accent.dark === value);
}

/** The same accent for the other mode. Unknown colours are lightened until they show on dark. */
export function accentForMode(hex: string, mode: KouThemeMode): string {
  const preset = findAccent(hex);
  if (preset) return preset[mode];
  const value = normalizeHex(hex);
  if (mode === "light") return value;
  const color = hexToOklch(value);
  let result = value;
  for (let l = color.l; l < 1 && getContrastRatio(result, "#17181c") < 4.6; l += 0.02) {
    result = oklchToHex({ ...color, l });
  }
  return result;
}

/** Sidebar backgrounds to choose from. The first one is the default. No colour appears twice. */
export const KOU_SIDEBARS: readonly KouSidebarPreset[] = [
  { id: "ink", name: "墨黑", light: "#111317", dark: "#08090b" },
  { id: "navy", name: "深蓝", light: "#0f1b2d", dark: "#0a121f" },
  { id: "pine", name: "松墨", light: "#11211c", dark: "#0a1512" },
  { id: "charcoal", name: "暖炭", light: "#1f1c17", dark: "#12100d" },
  { id: "plum", name: "绛紫", light: "#1c1529", dark: "#120d1b" },
  { id: "mist", name: "浅灰", nameDark: "石墨", light: "#f1f3f5", dark: "#23262b" },
  { id: "linen", name: "暖白", nameDark: "暖灰", light: "#f5f3ef", dark: "#282521" },
  { id: "night", name: "极夜", light: "#0a0a0a", dark: "#000000" }
] as const;

/** The preset a sidebar colour belongs to, in either mode */
export function findSidebar(hex: string): KouSidebarPreset | undefined {
  const value = normalizeHex(hex);
  return KOU_SIDEBARS.find((sidebar) => sidebar.light === value || sidebar.dark === value);
}

/** The same sidebar colour for the other mode. Unknown pale colours are darkened in dark mode. */
export function sidebarForMode(hex: string, mode: KouThemeMode): string {
  const preset = findSidebar(hex);
  if (preset) return preset[mode];
  const value = normalizeHex(hex);
  if (mode === "light" || getRelativeLuminance(value) < 0.05) return value;
  const color = hexToOklch(value);
  return oklchToHex({ h: color.h, c: Math.min(color.c, 0.05), l: 0.26 });
}

export const KOU_SIDEBAR_SWATCHES: readonly KouColorSwatch[] = [
  { name: "近黑", hex: "#16181d", group: "carbon" },
  { name: "深黑", hex: "#0e0f12", group: "carbon" },
  { name: "曜石碳黑", hex: "#111317", group: "carbon" },
  { name: "纯墨极黑", hex: "#08090b", group: "carbon" },
  { name: "星夜靛黑", hex: "#13141c", group: "carbon" },
  { name: "钛金枪灰", hex: "#1e2127", group: "carbon" },
  { name: "铁青石板", hex: "#151f28", group: "iron" },
  { name: "深海藏青", hex: "#0c1726", group: "iron" },
  { name: "普鲁士夜", hex: "#102437", group: "iron" },
  { name: "北欧雾钢", hex: "#242e38", group: "iron" },
  { name: "松烟暖黑", hex: "#181614", group: "kyoto" },
  { name: "胡桃焙炭", hex: "#211b17", group: "kyoto" },
  { name: "深林冷杉", hex: "#0f1f1a", group: "kyoto" },
  { name: "苔岩青墨", hex: "#162220", group: "kyoto" },
  { name: "乌木檀紫", hex: "#1a1423", group: "kyoto" },
  { name: "勃艮第酒", hex: "#241318", group: "kyoto" },
  { name: "冷瓷浅钢", hex: "#e8ecf1", group: "light" },
  { name: "原浆亚麻", hex: "#efede7", group: "light" }
] as const;

export const KOU_CANVAS_SWATCHES: readonly KouColorSwatch[] = [
  { name: "纯白铜版", hex: "#ffffff" },
  { name: "温润和纸", hex: "#fbfaf6" },
  { name: "冷雾素瓷", hex: "#f6f8fb" },
  { name: "羊皮暖米", hex: "#f5f2ea" },
  { name: "青瓷微白", hex: "#f3f7f5" },
  { name: "建筑微灰", hex: "#f1f3f6" },
  { name: "深灰", hex: "#17181c" },
  { name: "暗曜碳灰", hex: "#17191e" },
  { name: "深空玄黑", hex: "#111215" },
  { name: "暖炭夜读", hex: "#191715" },
  { name: "深海夜航", hex: "#111822" }
] as const;

export const KOU_ACCENT_SWATCHES: readonly KouColorSwatch[] = [
  { name: "橙色", hex: "#b04c06" },
  { name: "浅橙", hex: "#ee9550" },
  { name: "靛蓝", hex: "#1b3f8b" },
  { name: "浅靛蓝", hex: "#5584e0" },
  { name: "印泥朱砂", hex: "#b83b2a" },
  { name: "工程钢青", hex: "#1f5573" },
  { name: "琥珀", hex: "#c88723" },
  { name: "极简纯墨", hex: "#18191c" },
  { name: "精密靛青", hex: "#474bc2" },
  { name: "钴蓝", hex: "#1d4ed8" },
  { name: "松针墨绿", hex: "#1d6148" },
  { name: "青玉冷翠", hex: "#0f6a6b" },
  { name: "青铜橄榄", hex: "#4b5d3b" },
  { name: "赤陶赭石", hex: "#a64b2a" },
  { name: "檀紫乌墨", hex: "#5f3870" },
  { name: "冷银白墨", hex: "#e5e7eb" }
] as const;
