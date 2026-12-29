import type { ComponentCategory, ComponentDocSpec } from "./component-doc-types.js";
import { CORE_COMPONENT_DOCS } from "./component-docs-core.js";
import { ADVANCED_COMPONENT_DOCS } from "./component-docs-advanced.js";
import { DISPLAY_COMPONENT_DOCS } from "./component-docs-display.js";
import { CHAT_COMPONENT_DOCS } from "./component-docs-chat.js";
import { ENTRY_COMPONENT_DOCS } from "./component-docs-entry.js";
import { FEEDBACK_COMPONENT_DOCS } from "./component-docs-feedback.js";
import { MORE_COMPONENT_DOCS } from "./component-docs-more.js";
import { RICH_COMPONENT_DOCS } from "./component-docs-rich.js";
import { FORM_COMPONENT_DOCS } from "./component-docs-forms.js";

export const ALL_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  ...CORE_COMPONENT_DOCS,
  ...FORM_COMPONENT_DOCS,
  ...ENTRY_COMPONENT_DOCS,
  ...DISPLAY_COMPONENT_DOCS,
  ...ADVANCED_COMPONENT_DOCS,
  ...FEEDBACK_COMPONENT_DOCS,
  ...CHAT_COMPONENT_DOCS,
  ...RICH_COMPONENT_DOCS,
  ...MORE_COMPONENT_DOCS
];

export const CATEGORIES: readonly ComponentCategory[] = [
  "通用",
  "布局",
  "录入与导航",
  "数据展示",
  "组合组件"
];
