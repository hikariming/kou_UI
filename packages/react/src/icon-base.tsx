import type { ReactNode, SVGProps } from "react";
import type { KouIconData } from "@kou-ui/tokens/icons";

export interface KouIconProps extends Omit<SVGProps<SVGSVGElement>, "ref" | "children"> {
  size?: number | string;
  strokeWidth?: number;
  /** Colour of the solid mark: true uses the accent, a string is used as is. Same as the lines by default. */
  seal?: boolean | string;
  /** Read out by screen readers. Leave it out when text next to the icon says the same. */
  title?: string;
}

export function createKouIcon(icon: KouIconData): (props: KouIconProps) => ReactNode {
  return function KouIcon({ size = 20, strokeWidth = 1.5, seal = false, title, ...rest }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
        {...rest}
      >
        <path d={icon.line} stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
        <path d={icon.seal} fill={seal === true ? "var(--accent)" : seal || "currentColor"} />
      </svg>
    );
  };
}
