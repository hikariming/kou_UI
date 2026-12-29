import { Children, useRef, useState, type ReactNode } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouCarouselProps {
  /** Name for screen readers */
  label: string;
  /** Each child is one slide */
  children: ReactNode;
  className?: string;
}

/** Slides to swipe or page through. It never moves on its own. */
export function KouCarousel({ label, children, className = "" }: KouCarouselProps) {
  const { t } = useKouLocale();
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const slides = Children.toArray(children);
  const current = Math.min(index, slides.length - 1);

  const go = (next: number) => {
    const el = track.current;
    if (!el) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: calm ? "auto" : "smooth" });
  };
  const arrow = (name: string, path: string, next: number) => (
    <button type="button" aria-label={name} title={name} disabled={next < 0 || next >= slides.length} onClick={() => go(next)} className="kou-quiet-button kou-hit">
      <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
    </button>
  );

  return (
    <div role="group" aria-label={label} className={`kou-carousel ${className}`.trim()}>
      <div
        ref={track}
        tabIndex={0}
        aria-label={label}
        role="group"
        className="kou-carousel-track"
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
      >
        {slides}
      </div>
      {slides.length > 1 ? (
        <div className="kou-carousel-bar">
          <div className="kou-carousel-marks">
            {slides.map((_, idx) => (
              <button key={idx} type="button" aria-label={t("page", { page: idx + 1 })} aria-current={idx === current || undefined} onClick={() => go(idx)} />
            ))}
          </div>
          <span className="kou-tabular">{current + 1} / {slides.length}</span>
          {arrow(t("previousPage"), "M11 4L6 9l5 5", current - 1)}
          {arrow(t("nextPage"), "M7 4l5 5-5 5", current + 1)}
        </div>
      ) : null}
    </div>
  );
}
