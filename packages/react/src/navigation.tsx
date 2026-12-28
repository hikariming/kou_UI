import { useEffect, useId, useRef, type ReactNode } from "react";
import { KouButton } from "./primitives.js";
import { useKouLocale } from "./locale-context.js";

export interface KouTabItem<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export interface KouTabsProps<T extends string> {
  items: readonly KouTabItem<T>[];
  value: T;
  onChange: (next: T) => void;
}

export function KouTabs<T extends string>({ items, value, onChange }: KouTabsProps<T>) {
  return (
    <div
      role="group"
      className="flex gap-6 overflow-x-auto text-[13px]"
      style={{ borderBottom: "1px solid var(--rule)" }}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.value)}
            className={`kou-tab py-2.5 whitespace-nowrap cursor-pointer ${active ? "font-semibold" : ""}`}
            style={{
              color: active ? "var(--ink-1)" : "var(--ink-2)",
              boxShadow: active ? "inset 0 -2px 0 var(--accent)" : "none"
            }}
          >
            {item.label}
            {item.count !== undefined ? (
              <span
                className="pl-1.5 font-normal kou-tabular"
                style={{ color: "var(--ink-3)" }}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export interface KouPaginationProps {
  /** Starts at 1 */
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

/** First, last and the pages around the current one; null marks a gap. */
function pageList(page: number, pageCount: number): readonly (number | null)[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const from = Math.max(2, Math.min(page - 1, pageCount - 4));
  const to = Math.min(pageCount - 1, Math.max(page + 1, 5));
  const middle = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [1, ...(from > 2 ? [null] : []), ...middle, ...(to < pageCount - 1 ? [null] : []), pageCount];
}

export function KouPagination({ page, pageSize, total, onChange }: KouPaginationProps) {
  const { t } = useKouLocale();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(total, page * pageSize);
  const step = (label: string, target: number, path: string) => (
    <button type="button" aria-label={label} title={label} disabled={target < 1 || target > pageCount} onClick={() => onChange(target)} className="kou-page">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d={path} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
  return (
    <nav aria-label={t("pagination")} className="flex flex-wrap items-center justify-between gap-3 text-[13px]" style={{ color: "var(--ink-2)" }}>
      <span className="kou-tabular">
        {t("pageRange", { first, last, total })}
      </span>
      <span className="flex items-center gap-0.5">
        {step(t("previousPage"), page - 1, "M8.5 3.5L5 7l3.5 3.5")}
        {pageList(page, pageCount).map((item, idx) =>
          item === null ? (
            <span key={`gap-${idx}`} aria-hidden="true" className="w-7 text-center">…</span>
          ) : (
            <button key={item} type="button" aria-label={t("page", { page: item })} aria-current={item === page ? "page" : undefined} onClick={() => onChange(item)} className="kou-page kou-tabular">
              {item}
            </button>
          )
        )}
        {step(t("nextPage"), page + 1, "M5.5 3.5L9 7l-3.5 3.5")}
      </span>
    </nav>
  );
}

export interface KouStepItem {
  title: string;
  note?: string;
}

export interface KouStepsProps {
  items: readonly KouStepItem[];
  /** Index of the step in progress. Use items.length when everything is done. */
  current: number;
  direction?: "vertical" | "horizontal";
}

export function KouSteps({ items, current, direction = "vertical" }: KouStepsProps) {
  if (direction === "horizontal") {
    return (
      <ol className="list-none flex items-center gap-3 overflow-x-auto text-sm">
        {items.map((item, idx) => {
          const reached = idx <= current;
          return (
            <li
              key={item.title}
              aria-current={idx === current ? "step" : undefined}
              className={`flex items-center gap-3 ${idx < items.length - 1 ? "flex-1" : ""}`}
            >
              <span
                className="w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-[13px] font-semibold"
                style={{
                  backgroundColor: reached ? "var(--accent)" : "var(--vp-well)",
                  color: reached ? "var(--accent-fg)" : "var(--ink-2)"
                }}
              >
                {idx < current ? "✓" : idx + 1}
              </span>
              <span
                className={`whitespace-nowrap ${idx === current ? "font-semibold" : ""}`}
                style={{ color: reached ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                {item.title}
              </span>
              {idx < items.length - 1 ? (
                <span
                  className="flex-1 min-w-6 h-px"
                  style={{ backgroundColor: idx < current ? "var(--accent)" : "var(--rule-strong)" }}
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol className="list-none text-[13px]">
      {items.map((item, idx) => {
        const done = idx < current;
        const active = idx === current;
        return (
          <li
            key={item.title}
            aria-current={active ? "step" : undefined}
            className="relative flex gap-3 pb-5"
          >
            {idx < items.length - 1 ? (
              <span
                className="absolute left-[5px] top-4 bottom-0 w-px"
                style={{ backgroundColor: done ? "var(--accent)" : "var(--rule-strong)" }}
              />
            ) : null}
            <span
              className="relative mt-[3px] w-[11px] h-[11px] shrink-0 rounded-full"
              style={{
                backgroundColor: done ? "var(--accent)" : "var(--vp-bg)",
                border: `${active ? 3 : 1}px solid ${
                  done || active ? "var(--accent)" : "var(--rule-strong)"
                }`
              }}
            />
            <span className="flex-1 flex items-baseline justify-between gap-3">
              <span
                className={active ? "font-semibold" : ""}
                style={{ color: done || active ? "var(--ink-1)" : "var(--ink-3)" }}
              >
                {item.title}
              </span>
              {item.note ? (
                <span className="kou-tabular text-right" style={{ color: "var(--ink-2)" }}>
                  {item.note}
                </span>
              ) : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export interface KouDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Actions pinned to the bottom */
  footer?: ReactNode;
  /** "tray" is dark and narrow, for menus */
  tone?: "sheet" | "tray";
  children: ReactNode;
}

/** Side panel for details and short forms. Closes on Escape or a click outside. */
export function KouDrawer({ open, onClose, title, footer, tone = "sheet", children }: KouDrawerProps) {
  const { t } = useKouLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    // The native modal dialog traps focus and gives it back on close
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        // A file picker inside also sends "cancel"
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`kou-drawer ${tone === "tray" ? "is-tray" : ""}`.trim()}
    >
      {open ? (
        <div className="h-full flex flex-col">
          <header
            className="px-6 py-4 flex items-center justify-between gap-4"
            style={{ borderBottom: "1px solid var(--rule)" }}
          >
            <h2 id={titleId} className="text-sm font-semibold">
              {title}
            </h2>
            <KouButton size="sm" variant="ghost" onClick={onClose}>
              {t("close")}
            </KouButton>
          </header>
          <div className={`flex-1 overflow-y-auto ${tone === "tray" ? "px-3 py-4" : "px-6 py-5"} space-y-6`}>{children}</div>
          {footer ? (
            <footer
              className="px-6 py-4 flex items-center justify-end gap-2"
              style={{ borderTop: "1px solid var(--rule)" }}
            >
              {footer}
            </footer>
          ) : null}
        </div>
      ) : null}
    </dialog>
  );
}
