import { h, type FunctionalComponent } from "vue";
import type { KouIconData } from "@kou-ui/tokens/icons";

export interface KouIconProps {
  size?: number | string;
  strokeWidth?: number;
  /** Colour of the solid mark: true uses the accent, a string is used as is. Same as the lines by default. */
  seal?: boolean | string;
  /** Read out by screen readers. Leave it out when text next to the icon says the same. */
  title?: string;
}

export function createKouIcon(icon: KouIconData): FunctionalComponent<KouIconProps> {
  const KouIcon: FunctionalComponent<KouIconProps> = ({ size = 20, strokeWidth = 1.5, seal = false, title }) =>
    h(
      "svg",
      { width: size, height: size, viewBox: "0 0 24 24", fill: "none", ...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true }) },
      [
        h("path", { d: icon.line, stroke: "currentColor", "stroke-width": strokeWidth, "stroke-linecap": "round", "stroke-linejoin": "round" }),
        h("path", { d: icon.seal, fill: seal === true ? "var(--accent)" : seal || "currentColor" })
      ]
    );
  KouIcon.props = { size: [Number, String], strokeWidth: Number, seal: [Boolean, String], title: String };
  return KouIcon;
}
