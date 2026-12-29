import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouPicture {
  src: string;
  alt: string;
}

export interface KouImageProps extends KouPicture {
  width?: number | string;
  height?: number | string;
  /** Pictures to page through once enlarged. Include this one. */
  gallery?: readonly KouPicture[];
  /** Set to false to only show it */
  preview?: boolean;
  className?: string;
  style?: CSSProperties;
}

const START = { zoom: 1, turn: 0, x: 0, y: 0 };

function Viewer({ pictures, first, onClose }: { pictures: readonly KouPicture[]; first: number; onClose: () => void }) {
  const { t } = useKouLocale();
  const ref = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(first);
  const [view, setView] = useState(START);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const picture = pictures[index];

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const go = (step: number) => {
    setIndex((index + step + pictures.length) % pictures.length);
    setView(START);
  };
  const zoom = (factor: number) => setView((now) => {
    const next = Math.min(8, Math.max(0.5, now.zoom * factor));
    return next <= 1 ? { ...now, zoom: next, x: 0, y: 0 } : { ...now, zoom: next };
  });
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft" && pictures.length > 1) go(-1);
    else if (e.key === "ArrowRight" && pictures.length > 1) go(1);
    else if (e.key === "+" || e.key === "=") zoom(1.5);
    else if (e.key === "-") zoom(1 / 1.5);
    else return;
    e.preventDefault();
  };
  const onPointerMove = (e: PointerEvent) => {
    const from = drag.current;
    if (!from) return;
    drag.current = { x: e.clientX, y: e.clientY };
    setView((now) => ({ ...now, x: now.x + e.clientX - from.x, y: now.y + e.clientY - from.y }));
  };
  const button = (label: string, path: string, onClick: () => void, disabled = false) => (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="kou-viewer-button">
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
    </button>
  );

  return (
    <dialog
      ref={ref}
      aria-label={picture.alt || t("viewImage")}
      className="kou-viewer"
      onKeyDown={onKeyDown}
      onClose={onClose}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget || (e.target instanceof HTMLElement && e.target.dataset.stage)) onClose();
      }}
    >
      <div data-stage="true" className="kou-viewer-stage">
        <img
          key={picture.src}
          src={picture.src}
          alt={picture.alt}
          draggable={false}
          data-zoomed={view.zoom > 1 || undefined}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom}) rotate(${view.turn}deg)` }}
          onPointerDown={(e) => {
            if (view.zoom <= 1) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
        />
      </div>
      <div className="kou-viewer-bar">
        {pictures.length > 1 ? (
          <>
            {button(t("previous"), "M11 4L6 9l5 5", () => go(-1))}
            <span className="kou-tabular px-1">{index + 1} / {pictures.length}</span>
            {button(t("next"), "M7 4l5 5-5 5", () => go(1))}
          </>
        ) : null}
        {button(t("zoomOut"), "M4 9h10", () => zoom(1 / 1.5), view.zoom <= 0.5)}
        {button(t("zoomIn"), "M4 9h10M9 4v10", () => zoom(1.5), view.zoom >= 8)}
        {button(t("rotate"), "M14 9a5 5 0 11-1.6-3.7M14 3v3h-3", () => setView((now) => ({ ...now, turn: now.turn + 90 })))}
        {button(t("close"), "M5 5l8 8M13 5l-8 8", onClose)}
      </div>
    </dialog>
  );
}

/** Marks an SVG without its own width, which would otherwise take no space */
function markSizeless(image: HTMLImageElement) {
  if (image.getClientRects().length > 0) image.toggleAttribute("data-sizeless", image.hasAttribute("data-sizeless") || image.offsetWidth === 0);
}

/** A picture that opens large on click, with zoom and rotation. */
export function KouImage({ src, alt, width, height, gallery, preview = true, className = "", style }: KouImageProps) {
  const { t } = useKouLocale();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState<string>();
  const size = { width, height, ...style };
  if (failed === src) {
    return (
      <span role="img" aria-label={alt} className={`kou-image-failed ${className}`.trim()} style={size}>
        {t("imageFailed")}{alt ? <span className="block">{alt}</span> : null}
      </span>
    );
  }
  const image = <img src={src} alt={alt} loading="lazy" onLoad={(e) => markSizeless(e.currentTarget)} onError={() => setFailed(src)} />;
  if (!preview) return <span className={`kou-image ${className}`.trim()} style={size}>{image}</span>;
  const pictures = gallery?.some((picture) => picture.src === src) ? gallery : [{ src, alt }];
  return (
    <>
      <button type="button" aria-label={alt ? `${t("viewImage")}: ${alt}` : t("viewImage")} onClick={() => setOpen(true)} className={`kou-image ${className}`.trim()} style={size}>{image}</button>
      {open ? <Viewer pictures={pictures} first={pictures.findIndex((picture) => picture.src === src)} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
