import type { Component, VNodeChild } from "vue";
import type { KouLocale, KouOfficialThemeId, KouThemeSeeds } from "@kou-ui/tokens";

/** Text, a vnode from h(), or a component such as an icon */
export type KouContentValue = VNodeChild | Component;

export type KouButtonVariant = "primary" | "secondary" | "ghost" | "link";

export interface KouButtonProps {
  /** Use at most one primary button per page */
  variant?: KouButtonVariant;
  size?: "sm" | "md";
  icon?: KouContentValue;
  shortcut?: string;
  /** Shows a spinner and ignores clicks. The width stays the same. */
  loading?: boolean;
  disabled?: boolean;
}

export interface KouSegmentOption<T extends string = string> {
  value: T;
  label: string;
}

export interface KouRadioOption<T extends string = string> {
  value: T;
  label: KouContentValue;
}

export interface KouTabItem<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

export interface KouSelectOption {
  value: string;
  label: string;
  /** Before the label, in the list and on the button. An icon, avatar or progress ring. */
  icon?: KouContentValue;
  /** Short grey text on the right */
  hint?: string;
  /** Second line in the list, for what the option means */
  note?: string;
  disabled?: boolean;
}

/** A choice next to the send button, such as the model or how long to think */
export interface KouComposerPicker {
  id: string;
  /** Name for screen readers */
  label: string;
  value: string;
  /** hint and note tell people what they choose */
  options: readonly KouSelectOption[];
}

export interface KouPicture {
  src: string;
  alt: string;
}

export interface KouAnchorItem {
  /** id of the element it leads to */
  id: string;
  label: string;
  /** 2 sits one step to the right */
  level?: 1 | 2;
}

export interface KouTransferItem {
  id: string;
  label: string;
  /** Short grey text on the right */
  hint?: string;
  disabled?: boolean;
}

export interface KouListItem {
  id: string;
  title: string;
  text?: string;
  /** Icon at the left */
  leading?: KouContentValue;
  /** Time, amount or count at the right, in monospaced digits */
  meta?: string | number;
}

export interface KouToastOptions {
  title: string;
  text?: string;
  /** Errors stay until closed */
  tone?: "info" | "success" | "error";
  /** One thing to do about it, such as undoing */
  action?: { label: string; onClick: () => void };
  /** Milliseconds; 0 keeps it until closed */
  duration?: number;
}

export interface KouDraft {
  text: string;
  files: readonly File[];
}

export interface KouChatFile {
  name: string;
  href?: string;
  /** Picture to show instead of the name */
  image?: string;
  /** Such as the size */
  note?: string;
}

export interface KouChatSource {
  name: string;
  /** Where in the source, such as a page */
  note?: string;
}

export interface KouDateRange {
  start: string;
  end: string;
}

export interface KouHeaderAction {
  label: string;
  shortcut?: string;
  icon?: KouContentValue;
  onClick: () => void;
}

export interface KouSpecItem {
  label: string;
  value: string;
  note?: string;
}

export interface KouDescriptionItem {
  label: string;
  value: KouContentValue;
}

export interface KouTimelineItem {
  title: KouContentValue;
  time?: string;
  text?: KouContentValue;
}

export interface KouCollapseItem {
  id: string;
  title: string;
  content?: KouContentValue;
}

export interface KouStepItem {
  title: string;
  note?: string;
}

export interface KouDropdownItem {
  id: string;
  label: string;
  icon?: KouContentValue;
  danger?: boolean;
  onSelect?: () => void;
}

export interface KouCommandItem {
  id: string;
  group: string;
  label: string;
  shortcut?: string;
  icon?: KouContentValue;
  onSelect?: () => void;
}

export interface KouMenuItem {
  id: string;
  label: string;
  icon?: KouContentValue;
  /** Count shown at the right end */
  badge?: string | number;
  /** Turns the item into a link */
  href?: string;
  /** Items that share a group sit under one heading; keep them next to each other */
  group?: string;
  children?: readonly KouMenuItem[];
}

/** Same as a menu item, so entries can have headings, counts and children */
export type KouNavItem = KouMenuItem;

export interface KouWorkspaceGaugeItem {
  id: string;
  name: string;
  score: number;
}

export interface KouSidebarOptions {
  brandName?: string;
  /** Makes the brand a link */
  brandHref?: string;
  /** Name of the navigation for screen readers */
  navLabel?: string;
  items: readonly KouNavItem[];
  activeId: string;
  workspacesLabel?: string;
  workspaces?: readonly KouWorkspaceGaugeItem[];
  searchPlaceholder?: string;
}

export interface KouTableColumn<Row> {
  /** Also names the slot for this column: #cell-<key>="{ row }" */
  key: string;
  header: string;
  align?: "left" | "right";
  mono?: boolean;
  /** Return the raw value to make this column sortable */
  sortValue?: (row: Row) => string | number;
  /** Without this or a slot, the cell shows row[key] */
  render?: (row: Row) => KouContentValue;
}

export interface KouTrendPoint {
  label: string;
  primary: number;
  secondary?: number;
  /** Text shown on hover */
  readout?: string;
}

export type KouHeatLevel = 1 | 2 | 3 | 4 | 5;

export interface KouHeatmapRow {
  label: string;
  levels: readonly KouHeatLevel[];
}

/**
 * "shades" steps through the theme colour; use it for ordered groups and comparisons.
 * "series" uses distinct hues; use it for unrelated groups.
 */
export type KouPlotPalette = "shades" | "series";

export interface KouPlotSeries {
  name: string;
  values: readonly number[];
  /** Line charts only: for plans, targets and forecasts */
  dashed?: boolean;
}

export interface KouPlotProps {
  /** Describes the chart to screen readers */
  title: string;
  labels: readonly string[];
  /** At most five series */
  series: readonly KouPlotSeries[];
  height?: number;
  palette?: KouPlotPalette;
  format?: (value: number) => string;
}

export interface KouShare {
  label: string;
  value: number;
}

export interface KouCodeLine {
  lineNumber: number;
  content: string;
  highlighted?: boolean;
}

export interface KouForensicsItem {
  id: string;
  score: number;
  title: string;
  scaleMeta: string;
  owner: string;
  date: string;
  inspectorTitle: string;
  fileLocation: string;
  advice: string;
  lines: readonly KouCodeLine[];
}

export interface KouThemeProviderProps {
  defaultTheme?: KouOfficialThemeId;
  defaultSeeds?: Partial<KouThemeSeeds>;
  /** Pass an empty string to stop saving the choice in localStorage */
  storageKey?: string;
  /** Language of the built-in texts, from @kou-ui/vue/locales. Simplified Chinese by default. */
  locale?: KouLocale;
}
