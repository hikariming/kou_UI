import { useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { KouCalendar, todayIso } from "./calendar.js";
import { KouPopup } from "./popup.js";
import { KouButton } from "./primitives.js";
import { useKouLocale } from "./locale-context.js";

export interface PickerShellProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  text: ReactNode;
  filled: boolean;
  /** The text is words, not a date or a number */
  prose?: boolean;
  /** Replaces the calendar icon */
  icon?: ReactNode;
  className?: string;
  disabled?: boolean;
  label?: string;
  invalid?: boolean;
  footer: ReactNode;
  children: ReactNode;
}

export function PickerShell({ open, setOpen, text, filled, prose = false, icon, className = "", disabled, label, invalid, footer, children }: PickerShellProps) {
  const triggerRef: RefObject<HTMLButtonElement | null> = useRef(null);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    setOpen(false);
    triggerRef.current?.focus();
  };
  return (
    <span className={`relative block ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        data-open={open || undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={open ? onKeyDown : undefined}
        className="kou-input kou-control w-full pl-3 pr-2.5 flex items-center gap-2 text-left cursor-pointer"
      >
        <span className={`flex-1 min-w-0 truncate ${prose ? "" : "kou-tabular"}`.trim()} style={filled ? undefined : { color: "var(--ink-3)" }}>
          {text}
        </span>
        {icon ?? (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="shrink-0" style={{ color: "var(--ink-3)" }}>
            <rect x="1.75" y="2.75" width="10.5" height="9.5" rx="1.75" stroke="currentColor" strokeWidth="1.3" />
            <path d="M2 5.75h10M4.5 1.5v2.25M9.5 1.5v2.25" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        )}
      </button>
      {open ? (
        <KouPopup anchorRef={triggerRef} onClose={() => setOpen(false)} onKeyDown={onKeyDown}>
          <div className="px-3 pt-3">{children}</div>
          <div className="mt-2 px-3 pb-2 pt-2 flex items-center justify-between" style={{ borderTop: "1px solid var(--rule)" }}>
            {footer}
          </div>
        </KouPopup>
      ) : null}
    </span>
  );
}

interface PickerBase {
  placeholder?: string;
  /** Earliest and latest day that can be picked, YYYY-MM-DD */
  min?: string;
  max?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

export interface KouDatePickerProps extends PickerBase {
  /** YYYY-MM-DD, or an empty string */
  value: string;
  onChange: (next: string) => void;
}

export function KouDatePicker({ value, onChange, placeholder, min, max, ...rest }: KouDatePickerProps) {
  const { t } = useKouLocale();
  const [open, setOpen] = useState(false);
  const today = todayIso();
  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
  };
  return (
    <PickerShell
      open={open}
      setOpen={setOpen}
      filled={value !== ""}
      text={value || (placeholder ?? t("pickDate"))}
      label={rest["aria-label"]}
      invalid={rest["aria-invalid"]}
      disabled={rest.disabled}
      className={rest.className}
      footer={
        <>
          <KouButton size="sm" variant="ghost" disabled={(min ? today < min : false) || (max ? today > max : false)} onClick={() => pick(today)}>{t("today")}</KouButton>
          <KouButton size="sm" variant="ghost" disabled={value === ""} onClick={() => pick("")}>{t("clear")}</KouButton>
        </>
      }
    >
      <KouCalendar value={value} onChange={pick} min={min} max={max} autoFocus />
    </PickerShell>
  );
}

export interface KouDateRange {
  start: string;
  end: string;
}

export interface KouDateRangePickerProps extends PickerBase {
  value: KouDateRange;
  onChange: (next: KouDateRange) => void;
}

/** Click the first and last day. onChange runs once both are chosen. */
export function KouDateRangePicker({ value, onChange, placeholder, min, max, ...rest }: KouDateRangePickerProps) {
  const { t } = useKouLocale();
  const [open, setOpen] = useState(false);
  const [first, setFirst] = useState<string | null>(null);
  const toggle = (next: boolean) => {
    setFirst(null);
    setOpen(next);
  };
  const pick = (iso: string) => {
    if (first === null) return setFirst(iso);
    onChange(first <= iso ? { start: first, end: iso } : { start: iso, end: first });
    toggle(false);
  };
  const filled = value.start !== "" && value.end !== "";
  return (
    <PickerShell
      open={open}
      setOpen={toggle}
      filled={filled}
      text={filled ? t("dateRange", { start: value.start, end: value.end }) : (placeholder ?? t("pickDateRange"))}
      label={rest["aria-label"]}
      invalid={rest["aria-invalid"]}
      disabled={rest.disabled}
      className={rest.className}
      footer={
        <>
          <span className="pl-2 text-xs" style={{ color: "var(--ink-2)" }}>{first ? t("pickEnd") : t("pickStart")}</span>
          <KouButton
            size="sm"
            variant="ghost"
            disabled={!filled && first === null}
            onClick={() => {
              onChange({ start: "", end: "" });
              toggle(false);
            }}
          >
            {t("clear")}
          </KouButton>
        </>
      }
    >
      <KouCalendar value={first ?? value.start} end={first ? "" : value.end} onChange={pick} min={min} max={max} autoFocus />
    </PickerShell>
  );
}
