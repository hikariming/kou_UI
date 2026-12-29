import { useMemo, type ReactNode } from "react";
import { watermarkImage } from "@kou-ui/tokens";

export interface KouWatermarkProps {
  /** One line or several, such as a name and a date */
  text: string | readonly string[];
  /** 0 to 1 */
  opacity?: number;
  /** Space between two marks in pixels */
  gap?: number;
  children: ReactNode;
}

/** Repeats a text over its content. It reminds people; it does not stop anyone from copying. */
export function KouWatermark({ text, opacity = 0.09, gap = 72, children }: KouWatermarkProps) {
  const lines = typeof text === "string" ? text : text.join("\n");
  const image = useMemo(() => watermarkImage(lines.split("\n"), gap), [lines, gap]);
  return (
    <div className="kou-watermark">
      {children}
      <div aria-hidden="true" style={{ maskImage: image, WebkitMaskImage: image, opacity }} />
    </div>
  );
}
