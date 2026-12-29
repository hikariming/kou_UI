import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouToastOptions {
  title: string;
  text?: string;
  /** Errors stay until closed */
  tone?: "info" | "success" | "error";
  /** One thing to do about it, such as undoing */
  action?: { label: string; onClick: () => void };
  /** Milliseconds; 0 keeps it until closed */
  duration?: number;
}

type Show = (toast: string | KouToastOptions) => void;
interface Item extends KouToastOptions {
  id: number;
}

const KouToastContext = createContext<Show | null>(null);

/** Shows a short message at the bottom of the screen. Needs a KouToastProvider above. */
export function useKouToast(): Show {
  const show = useContext(KouToastContext);
  if (!show) throw new Error("useKouToast needs a <KouToastProvider> above it");
  return show;
}

function Toast({ item, onClose }: { item: Item; onClose: (id: number) => void }) {
  const { t } = useKouLocale();
  const [held, setHeld] = useState(false);
  const { id, title, text, tone = "info", action, duration = tone === "error" ? 0 : 4000 } = item;
  useEffect(() => {
    if (held || duration === 0) return;
    const timer = setTimeout(() => onClose(id), duration);
    return () => clearTimeout(timer);
  }, [held, duration, id, onClose]);

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      data-tone={tone}
      className="kou-toast"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="kou-toast-mark">
        <circle cx="8" cy="8" r="7" fill="currentColor" />
        <path d={tone === "success" ? "M5 8.2l2.1 2.1L11 6.2" : tone === "error" ? "M8 4.5v4M8 11.2v.1" : "M8 7.5v4M8 4.8v.1"} stroke="var(--vp-raised)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="flex-1 min-w-0">
        <div className="font-medium">{title}</div>
        {text ? <div style={{ color: "var(--ink-2)" }}>{text}</div> : null}
      </div>
      {action ? (
        <button
          type="button"
          className="kou-toast-action kou-hit"
          onClick={() => {
            onClose(id);
            action.onClick();
          }}
        >
          {action.label}
        </button>
      ) : null}
      <button type="button" aria-label={t("close")} className="kou-toast-close kou-hit" onClick={() => onClose(id)}>×</button>
    </div>
  );
}

/** Put one near the root, inside KouThemeProvider. */
export function KouToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<readonly Item[]>([]);
  const nextId = useRef(1);
  const layer = useRef<HTMLDivElement>(null);
  const show = useCallback<Show>((toast) => {
    const item = { ...(typeof toast === "string" ? { title: toast } : toast), id: nextId.current++ };
    setItems((list) => [...list.slice(-3), item]);
  }, []);
  const close = useCallback((id: number) => setItems((list) => list.filter((item) => item.id !== id)), []);
  const newest = items[items.length - 1]?.id ?? 0;

  useEffect(() => {
    const el = layer.current;
    if (!el || typeof el.showPopover !== "function") return;
    const shown = el.matches(":popover-open");
    // The last one shown is on top: come up again when a dialog may have opened since
    if (shown && (newest === 0 || document.querySelector("dialog[open]"))) el.hidePopover();
    if (newest !== 0 && !el.matches(":popover-open")) el.showPopover();
  }, [newest]);

  return (
    <KouToastContext.Provider value={show}>
      {children}
      <div ref={layer} popover="manual" className="kou-toasts">
        {items.map((item) => <Toast key={item.id} item={item} onClose={close} />)}
      </div>
    </KouToastContext.Provider>
  );
}
