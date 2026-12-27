import { useEffect, useRef, useState } from "react";

export type Spans = Readonly<Record<string, readonly [start: number, end: number]>>;

const MOVE_MS = 520;

/** Moves bars from the old plan to the new one. Bars further down the chain leave later, so a change ripples. */
export function useTween(target: Spans, delays: Readonly<Record<string, number>>, instant: boolean): Spans {
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    const from = current.current;
    if (instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = target;
      setShown(target);
      return;
    }
    const moving = Object.keys(target).filter((id) => from[id][0] !== target[id][0] || from[id][1] !== target[id][1]);
    if (moving.length === 0) return;
    const first = Math.min(...moving.map((id) => delays[id]));
    const began = performance.now();
    let frame = requestAnimationFrame(function draw(now) {
      let done = true;
      const next: Record<string, readonly [number, number]> = { ...target };
      for (const id of moving) {
        const t = Math.max(0, Math.min(1, (now - began - (delays[id] - first)) / MOVE_MS));
        if (t < 1) done = false;
        const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
        next[id] = [
          from[id][0] + (target[id][0] - from[id][0]) * eased,
          from[id][1] + (target[id][1] - from[id][1]) * eased
        ];
      }
      current.current = next;
      setShown(next);
      if (!done) frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, delays, instant]);

  return shown;
}
