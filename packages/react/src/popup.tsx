import {
  useEffect,
  useLayoutEffect,
  useRef,
  type KeyboardEventHandler,
  type ReactNode,
  type RefObject
} from "react";

const GAP = 6;
const EDGE = 8;

export interface KouPopupProps {
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  /** Make the popup at least as wide as its trigger */
  matchWidth?: boolean;
  /** Which edge of the trigger it lines up with */
  align?: "left" | "right";
  className?: string;
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
  children: ReactNode;
}

/**
 * Floating layer under (or above) a trigger. It uses the browser's top layer,
 * so scrolling containers and dialogs never cut it off.
 */
export function KouPopup({ anchorRef, onClose, matchWidth = false, align = "left", className = "", onKeyDown, children }: KouPopupProps) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useLayoutEffect(() => {
    const el = ref.current;
    const anchor = anchorRef.current;
    if (!el || !anchor) return;
    if (typeof el.showPopover === "function") el.showPopover();

    const place = () => {
      const box = anchor.getBoundingClientRect();
      if (matchWidth) el.style.minWidth = `${box.width}px`;
      const below = window.innerHeight - box.bottom - GAP - EDGE;
      const above = box.top - GAP - EDGE;
      const up = el.offsetHeight > below && above > below;
      el.style.maxHeight = `${Math.max(120, up ? above : below)}px`;
      const left = align === "right" ? box.right - el.offsetWidth : box.left;
      el.style.left = `${Math.max(EDGE, Math.min(left, window.innerWidth - el.offsetWidth - EDGE))}px`;
      el.style.top = up ? `${box.top - GAP - el.offsetHeight}px` : `${box.bottom + GAP}px`;
      el.dataset.side = up ? "top" : "bottom";
    };
    place();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    observer?.observe(el);
    observer?.observe(anchor);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [anchorRef, matchWidth, align]);

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (!(e.target instanceof Node)) return;
      if (!ref.current?.contains(e.target) && !anchorRef.current?.contains(e.target)) close.current();
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [anchorRef]);

  return (
    <div
      ref={ref}
      popover="manual"
      className={`kou-popover kou-floating ${className}`.trim()}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        // Inside a <label> or a clickable row, a click here must not reach them
        if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
        e.stopPropagation();
      }}
    >
      {children}
    </div>
  );
}
