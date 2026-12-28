import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { KouPopup } from "./popup.js";
import { useKouLocale } from "./locale-context.js";

export interface KouModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  footer?: ReactNode;
  children: ReactNode;
}

/** Centred dialog. Closes on Escape or a click outside. */
export function KouModal({ open, onClose, title, footer, children }: KouModalProps) {
  const { t } = useKouLocale();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        // A file picker inside also sends "cancel"
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="kou-modal"
    >
      {open ? (
        <>
          <header className="px-6 pt-5 flex items-center justify-between gap-4">
            <h2 id={titleId} className="text-base font-semibold">
              {title}
            </h2>
            <button
              type="button"
              aria-label={t("close")}
              onClick={onClose}
              className="kou-touch w-7 h-7 text-lg leading-none cursor-pointer"
              style={{ color: "var(--ink-2)" }}
            >
              ×
            </button>
          </header>
          <div className="px-6 py-5 text-[13px]">{children}</div>
          {footer ? <footer className="px-6 pb-5 flex justify-end gap-2">{footer}</footer> : null}
        </>
      ) : null}
    </dialog>
  );
}

export interface KouDropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

export interface KouDropdownProps {
  /** Name for screen readers */
  label: string;
  /** Content of the trigger button */
  trigger: ReactNode;
  items?: readonly KouDropdownItem[];
  /** Free content instead of a list; call close() when done */
  children?: (close: () => void) => ReactNode;
  align?: "left" | "right";
  width?: number;
  triggerClassName?: string;
}

export function KouDropdown({
  label,
  trigger,
  items,
  children,
  align = "right",
  width = 168,
  triggerClassName = ""
}: KouDropdownProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex items-center justify-center cursor-pointer ${triggerClassName}`.trim()}
      >
        {trigger}
      </button>
      {open ? (
        <KouPopup anchorRef={triggerRef} align={align} onClose={() => setOpen(false)}>
          <div className="p-1 text-[13px]" style={{ width, maxWidth: "calc(100vw - 24px)" }}>
          {children
            ? children(() => setOpen(false))
            : items?.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    item.onSelect();
                  }}
                  className="kou-btn-ghost kou-touch w-full px-3 py-1.5 flex items-center gap-2.5 text-left cursor-pointer"
                  style={{ color: item.danger ? "var(--mark-alert)" : "var(--ink-1)" }}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
          </div>
        </KouPopup>
      ) : null}
    </>
  );
}
