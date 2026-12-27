import type { ReactNode } from "react";
import type { KouDerivedTokens } from "@kou-ui/tokens";

export interface ComponentPropRow {
  prop: string;
  description: string;
  type: string;
  defaultVal: string;
}

export interface ComponentDemoSpec {
  id: string;
  title: string;
  description: string;
  tsxCode: string;
  cssCode?: string;
  render: () => ReactNode;
}

export type ComponentCategory =
  | "通用 General"
  | "布局与壳层 Layout"
  | "录入与导航 Entry & Nav"
  | "数据与图表 Data & Viz"
  | "高阶工作台 Patterns";

export interface ComponentDocSpec {
  id: string;
  category: ComponentCategory;
  name: string;
  enName: string;
  summary: string;
  importStatement: string;
  whenToUse: readonly string[];
  demos: readonly ComponentDemoSpec[];
  props: readonly ComponentPropRow[];
  tokens: readonly (keyof KouDerivedTokens)[];
}
