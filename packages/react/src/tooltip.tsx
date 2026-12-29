import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { KouPopup } from "./popup.js";
import { KouButton } from "./primitives.js";
import { useKouLocale } from "./locale-context.js";

const GAP = 6;
const EDGE = 8;

export interface KouTooltipProps {
  /** A few words. Never the only place for something important: touch screens do not show it. */
  text: string;
  /** One element that can have focus, such as a button */
  children: ReactElement<{ "aria-describedby"?: string }>;
}

/** Explains a control on hover or keyboard focus. */
export function KouTooltip({ text, children }: KouTooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const tip = tipRef.current;
    const anchor = anchorRef.current;
    if (!open || !tip || !anchor || typeof tip.showPopover !== "function") return;
    tip.showPopover();
    const box = anchor.getBoundingClientRect();
    const left = box.left + (box.width - tip.offsetWidth) / 2;
    const top = box.top - GAP - tip.offsetHeight;
    tip.style.left = `${Math.max(EDGE, Math.min(left, window.innerWidth - tip.offsetWidth - EDGE))}px`;
    tip.style.top = `${top < EDGE ? box.bottom + GAP : top}px`;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
      if (tip.isConnected) tip.hidePopover();
    };
  }, [open, text]);

  return (
    <span
      ref={anchorRef}
      className="inline-flex"
      onPointerEnter={(e) => {
        if (e.pointerType === "touch") return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setOpen(true), 300);
      }}
      onPointerLeave={hide}
      onPointerDown={hide}
      onFocus={(e) => {
        if (e.target.matches(":focus-visible")) setOpen(true);
      }}
      onBlur={hide}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span ref={tipRef} id={id} role="tooltip" popover="manual" className="kou-tip">{text}</span>
    </span>
  );
}

export interface KouPopconfirmProps {
  title: string;
  /** What will happen */
  text?: ReactNode;
  confirmLabel?: string;
  /** For actions that cannot be undone */
  danger?: boolean;
  align?: "left" | "right";
  /** Return a promise to show a spinner; the box closes once it succeeds */
  onConfirm: () => unknown;
  /** The button that asks */
  children: ReactElement;
}

/** Asks once more, right next to the button. Use KouModal when there is more to read. */
export function KouPopconfirm({ title, text, confirmLabel, danger = false, align = "left", onConfirm, children }: KouPopconfirmProps) {
  const { t } = useKouLocale();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Starts on "cancel", so a second Enter does not confirm by accident
    if (open) boxRef.current?.querySelector("button")?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    anchorRef.current?.querySelector<HTMLElement>("button, a")?.focus();
  };
  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      close();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <span
        ref={anchorRef}
        className="inline-flex"
        onClick={(e) => {
          // The row or label around the button must not react as well
          e.stopPropagation();
          setOpen(true);
        }}
      >
        {children}
      </span>
      {open ? (
        <KouPopup
          anchorRef={anchorRef}
          align={align}
          onClose={() => (busy ? undefined : setOpen(false))}
          onKeyDown={(e) => {
            if (e.key !== "Escape" || busy) return;
            e.preventDefault();
            e.stopPropagation();
            close();
          }}
        >
          <div ref={boxRef} role="alertdialog" aria-labelledby={titleId} className="kou-popconfirm">
            <div id={titleId} className="font-semibold">{title}</div>
            {text ? <div className="pt-1" style={{ color: "var(--ink-2)" }}>{text}</div> : null}
            <div className="pt-3 flex justify-end gap-2">
              <KouButton size="sm" variant="ghost" disabled={busy} onClick={close}>{t("cancel")}</KouButton>
              <KouButton size="sm" loading={busy} className={danger ? "is-danger" : ""} onClick={confirm}>{confirmLabel ?? t("confirm")}</KouButton>
            </div>
          </div>
        </KouPopup>
      ) : null}
    </>
  );
}
