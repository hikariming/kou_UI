import type { KouColorSwatch, KouOfficialThemeId, KouThemePreset } from "./types.js";

/**
 * 3 Official Built-in Themes of kou_UI (扣 · 皇 · 工)
 * Combining Kyoto Imperial Lacquer/Seal Elegance with Industrial Instrument Precision.
 */
export const KOU_OFFICIAL_THEMES: readonly KouThemePreset[] = [
  {
    id: "kyoto-vermilion",
    name: "京漆朱印",
    nameEn: "Kyoto Lacquer & Vermilion",
    tagline: "默认旗舰：曜石黑漆侧栏 × 奉书纯白纸视口 × 皇室朱砂唯一印记，典雅克制且极具东方秩序定力。",
    seeds: {
      sidebar: "#111317",
      canvas: "#ffffff",
      accent: "#b83b2a",
      shellMode: "inset",
      indicatorMode: "accent",
      radius: "crisp"
    }
  },
  {
    id: "imperial-prussian",
    name: "重工蓝印",
    nameEn: "Imperial Iron & Blueprint",
    tagline: "工程冷钢：深海锻铁外托盘 × 白磁素瓷冷白视口 × 近代重工蓝图钢青，适合高密度架构与核心业务台账。",
    seeds: {
      sidebar: "#0c1726",
      canvas: "#f6f8fb",
      accent: "#1f5573",
      shellMode: "inset",
      indicatorMode: "accent",
      radius: "crisp"
    }
  },
  {
    id: "graphite-amber",
    name: "玄铁金继",
    nameEn: "Kurogane & Brass Kintsugi",
    tagline: "暗夜仪器：真漆纯墨底壳 × 玄铁暗曜视口（顶边 1px 镜面高光）× 金继黄铜琥珀单色刻度，零廉价霓虹感。",
    seeds: {
      sidebar: "#08090b",
      canvas: "#17191e",
      accent: "#c88723",
      shellMode: "inset",
      indicatorMode: "accent",
      radius: "crisp"
    }
  }
] as const;

export const KOU_DEFAULT_THEME_ID: KouOfficialThemeId = "kyoto-vermilion";

export function getOfficialTheme(id: KouOfficialThemeId): KouThemePreset {
  const found = KOU_OFFICIAL_THEMES.find((preset) => preset.id === id);
  return found ?? KOU_OFFICIAL_THEMES[0];
}

export const KOU_SIDEBAR_SWATCHES: readonly KouColorSwatch[] = [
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
  { name: "暗曜碳灰", hex: "#17191e" },
  { name: "深空玄黑", hex: "#111215" },
  { name: "暖炭夜读", hex: "#191715" },
  { name: "深海夜航", hex: "#111822" }
] as const;

export const KOU_ACCENT_SWATCHES: readonly KouColorSwatch[] = [
  { name: "皇室朱砂", hex: "#b83b2a" },
  { name: "工程钢青", hex: "#1f5573" },
  { name: "金继琥珀", hex: "#c88723" },
  { name: "极简纯墨", hex: "#18191c" },
  { name: "精密靛青", hex: "#474bc2" },
  { name: "皇家钴蓝", hex: "#1d4ed8" },
  { name: "松针墨绿", hex: "#1d6148" },
  { name: "青玉冷翠", hex: "#0f6a6b" },
  { name: "青铜橄榄", hex: "#4b5d3b" },
  { name: "赤陶赭石", hex: "#a64b2a" },
  { name: "檀紫乌墨", hex: "#5f3870" },
  { name: "冷银白墨", hex: "#e5e7eb" }
] as const;
