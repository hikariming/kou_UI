import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouSplitProps {
  first: ReactNode;
  second: ReactNode;
  /** Stack them instead of placing them side by side. Needs a height. */
  vertical?: boolean;
  /** Share of the first part in percent. Leave it out to let the component keep it. */
  size?: number;
  onSizeChange?: (next: number) => void;
  defaultSize?: number;
  min?: number;
  max?: number;
  className?: string;
}

/** Two parts with a line between them that can be dragged. A double click puts it back. */
export function KouSplit({ first, second, vertical = false, size, onSizeChange, defaultSize = 50, min = 20, max = 80, className = "" }: KouSplitProps) {
  const { t } = useKouLocale();
  const [own, setOwn] = useState(defaultSize);
  const [dragging, setDragging] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const share = Math.min(max, Math.max(min, size ?? own));

  const set = (next: number) => {
    const fitted = Math.round(Math.min(max, Math.max(min, next)) * 10) / 10;
    setOwn(fitted);
    if (fitted !== share) onSizeChange?.(fitted);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging || !box.current) return;
    const area = box.current.getBoundingClientRect();
    set(vertical ? ((e.clientY - area.top) / area.height) * 100 : ((e.clientX - area.left) / area.width) * 100);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === (vertical ? "ArrowUp" : "ArrowLeft")) set(share - 2);
    else if (e.key === (vertical ? "ArrowDown" : "ArrowRight")) set(share + 2);
    else if (e.key === "Home") set(min);
    else if (e.key === "End") set(max);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={box} data-vertical={vertical || undefined} data-dragging={dragging || undefined} className={`kou-split ${className}`.trim()}>
      <div style={{ flexBasis: `${share}%` }}>{first}</div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={t("resize")}
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-valuenow={Math.round(share)}
        aria-valuemin={min}
        aria-valuemax={max}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onDoubleClick={() => set(defaultSize)}
        onKeyDown={onKeyDown}
      />
      <div>{second}</div>
    </div>
  );
}
