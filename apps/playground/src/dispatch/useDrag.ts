import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

export type DragSource =
  | { type: "move"; id: string }
  | { type: "resize"; id: string }
  | { type: "order"; id: string };

export interface DragPoint {
  x: number;
  y: number;
}

interface DragHandlers {
  onStart: (source: DragSource, from: DragPoint) => void;
  onMove: (source: DragSource, point: DragPoint) => void;
  onEnd: (source: DragSource) => void;
}

const THRESHOLD = 4;

/** Mouse and pen dragging. Touch keeps its normal scrolling. */
export function useDrag(handlers: DragHandlers) {
  const latest = useRef(handlers);
  latest.current = handlers;
  const stop = useRef<(() => void) | null>(null);
  const [active, setActive] = useState<{ source: DragSource; point: DragPoint } | null>(null);

  const cancel = useCallback(() => {
    stop.current?.();
    stop.current = null;
    setActive(null);
  }, []);

  useEffect(() => cancel, [cancel]);

  const begin = useCallback(
    (e: ReactPointerEvent<HTMLElement>, source: DragSource) => {
      if (e.button !== 0 || e.pointerType === "touch") return;
      cancel();
      const from = { x: e.clientX, y: e.clientY };
      let started = false;
      const onMove = (event: PointerEvent) => {
        const point = { x: event.clientX, y: event.clientY };
        if (!started) {
          if (Math.hypot(point.x - from.x, point.y - from.y) < THRESHOLD) return;
          started = true;
          latest.current.onStart(source, from);
        }
        setActive({ source, point });
        latest.current.onMove(source, point);
      };
      const onUp = () => {
        cancel();
        if (started) latest.current.onEnd(source);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", cancel);
      stop.current = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", cancel);
      };
    },
    [cancel]
  );

  return { begin, cancel, active };
}
