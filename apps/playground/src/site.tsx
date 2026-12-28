import {
  Blocks,
  BookOpen,
  Boxes,
  ChartColumn,
  Compass,
  House,
  LayoutPanelLeft,
  Palette,
  PanelsTopLeft,
  Shapes,
  Stamp,
  Table2,
  TextCursorInput
} from "lucide-react";
import type { ReactNode } from "react";
import type { KouNavItem } from "@kou-ui/react";
import { KouIconFactory } from "@kou-ui/react/icons";
import { KOU_ICON_SETS } from "@kou-ui/tokens/icons";
import type { ComponentCategory } from "./data/component-doc-types.js";
import { ALL_COMPONENT_DOCS, CATEGORIES } from "./data/component-docs.js";

const ICON = 14;

const CATEGORY_ICONS: Readonly<Record<ComponentCategory, ReactNode>> = {
  通用: <Shapes size={ICON} />,
  布局: <LayoutPanelLeft size={ICON} />,
  录入与导航: <TextCursorInput size={ICON} />,
  数据展示: <ChartColumn size={ICON} />,
  组合组件: <Blocks size={ICON} />
};

/** The main site's side menu. Every id is also its address after the #. */
export const SITE_NAV: readonly KouNavItem[] = [
  { id: "home", label: "首页", icon: <House size={ICON} /> },
  {
    id: "guide",
    label: "指南",
    icon: <BookOpen size={ICON} />,
    children: [
      { id: "guide/quickstart", label: "快速开始" },
      { id: "guide/react-guide", label: "React" },
      { id: "guide/vue-guide", label: "Vue" },
      { id: "guide/ai-skill", label: "给 AI 的规则" }
    ]
  },
  {
    id: "design",
    label: "设计",
    icon: <Compass size={ICON} />,
    children: [
      { id: "design/values", label: "设计理念" },
      { id: "design/anti-patterns", label: "正反例" },
      { id: "design/colors", label: "颜色" },
      { id: "design/typography", label: "字体" },
      { id: "design/geometry", label: "布局与圆角" }
    ]
  },
  { id: "theme-lab", label: "自定义主题", icon: <Palette size={ICON} /> },
  {
    id: "components/overview",
    group: "组件",
    label: "全部组件",
    icon: <Table2 size={ICON} />,
    badge: ALL_COMPONENT_DOCS.length
  },
  {
    id: "icons",
    group: "组件",
    label: "图标",
    icon: <Stamp size={ICON} />,
    badge: KOU_ICON_SETS.reduce((sum, set) => sum + set.icons.length, 0)
  },
  ...CATEGORIES.map((category) => {
    const docs = ALL_COMPONENT_DOCS.filter((doc) => doc.category === category);
    return {
      id: `category-${category}`,
      group: "组件",
      label: category,
      icon: CATEGORY_ICONS[category],
      badge: docs.length,
      children: docs.map((doc) => ({ id: `components/${doc.id}`, label: doc.name }))
    };
  }),
  { id: "demo-admin", group: "示例", label: "通用后台", icon: <PanelsTopLeft size={ICON} />, href: "admin/" },
  { id: "demo-dispatch", group: "示例", label: "产线调度台", icon: <KouIconFactory size={ICON} />, href: "dispatch/" },
  { id: "demo-gallery", group: "示例", label: "组件展示", icon: <Boxes size={ICON} />, href: "gallery/" }
];

const DEFAULT_CHILD: Readonly<Record<string, string>> = {
  "": "home",
  guide: "guide/quickstart",
  design: "design/values",
  components: "components/overview"
};

const PAGE_IDS = new Set(SITE_NAV.flatMap((item) => [item.id, ...(item.children ?? []).map((child) => child.id)]));

/** Reads the page from the address; unknown addresses go to the home page. */
export function currentPage(): string {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const page = DEFAULT_CHILD[raw] ?? raw;
  return PAGE_IDS.has(page) ? page : "home";
}

export function openPage(page: string) {
  window.location.hash = page;
}

/** Heading and parent of a page, for the bar at the top of the sheet */
export function pageTitle(page: string): { title: string; parent?: string } {
  for (const item of SITE_NAV) {
    if (item.id === page) return { title: item.label, parent: item.group };
    const child = item.children?.find((entry) => entry.id === page);
    if (child) return { title: child.label, parent: item.group ? `${item.group} / ${item.label}` : item.label };
  }
  return { title: "首页" };
}
