import { h, isVNode, toRaw, type Component, type FunctionalComponent } from "vue";
import type { KouContentValue } from "./types.js";

function isComponent(value: unknown): value is Component {
  return typeof value === "function" || (typeof value === "object" && value !== null && !Array.isArray(value) && !isVNode(value));
}

/** Draws text, a vnode or a component. A component gets the size, which icon libraries understand. */
export const KouContent: FunctionalComponent<{ value?: KouContentValue; size?: number }> = ({ value, size }) => {
  const raw = toRaw(value);
  if (!isComponent(raw)) return raw;
  return h(raw, size === undefined ? null : { size });
};
KouContent.props = ["value", "size"];
KouContent.inheritAttrs = false;

/** Attributes for the control inside; class and style stay on the outer element. */
export function controlAttrs(attrs: Readonly<Record<string, unknown>>): Record<string, unknown> {
  const { class: _class, style: _style, ...rest } = attrs;
  return rest;
}
