import { useEffect, useRef, useState } from "react";

/** Counts from the old number to the new one, so a change is noticed. */
export function useCount(target: number, duration = 500) {
  const [shown, setShown] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = target;
      setShown(target);
      return;
    }
    const began = performance.now();
    let frame = requestAnimationFrame(function draw(now) {
      const t = Math.min(1, (now - began) / duration);
      current.current = Math.round(from + (target - from) * (1 - (1 - t) ** 3));
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return shown;
}
