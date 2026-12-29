import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { PickerShell } from "./date-picker.js";
import { KouButton } from "./primitives.js";
import { useKouLocale } from "./locale-context.js";

const two = (value: number) => String(value).padStart(2, "0");
const range = (count: number, step: number) => Array.from({ length: Math.ceil(count / step) }, (_, i) => two(i * step));

interface ColumnProps {
  label: string;
  options: readonly string[];
  value: string | undefined;
  autoFocus: boolean;
  onMove: (next: string) => void;
  onPick: (next: string) => void;
}

function Column({ label, options, value, autoFocus, onMove, onPick }: ColumnProps) {
  const ref = useRef<HTMLUListElement>(null);
  const current = value === undefined ? -1 : options.indexOf(value);

  useEffect(() => {
    if (autoFocus) ref.current?.focus({ preventScroll: true });
  }, [autoFocus]);
  useEffect(() => {
    const list = ref.current;
    const item = list?.children[current];
    if (list && item instanceof HTMLElement) list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
  }, [current]);

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const near = e.key === "ArrowLeft" ? "previousElementSibling" : e.key === "ArrowRight" ? "nextElementSibling" : null;
    if (near) {
      const next = e.currentTarget.parentElement?.[near]?.querySelector("ul");
      next?.focus();
    } else if (e.key === "ArrowDown") onMove(options[(current + 1) % options.length]);
    else if (e.key === "ArrowUp") onMove(options[(Math.max(current, 0) - 1 + options.length) % options.length]);
    else if (e.key === "Home") onMove(options[0]);
    else if (e.key === "End") onMove(options[options.length - 1]);
    else if ((e.key === "Enter" || e.key === " ") && value !== undefined) onPick(value);
    else return;
    e.preventDefault();
  };

  return (
    <div className="kou-time-column">
      <div className="kou-time-label">{label}</div>
      <ul ref={ref} role="listbox" aria-label={label} tabIndex={0} onKeyDown={onKeyDown}>
        {options.map((option) => (
          <li key={option} role="option" aria-selected={option === value} onClick={() => onPick(option)} className="kou-time-option">
            {option}
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface KouTimePickerProps {
  /** HH:mm, or HH:mm:ss with seconds; an empty string when nothing is picked */
  value: string;
  onChange: (next: string) => void;
  /** Also pick seconds */
  seconds?: boolean;
  /** Minutes between two choices */
  minuteStep?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

export function KouTimePicker({ value, onChange, seconds = false, minuteStep = 1, placeholder, disabled, className, ...rest }: KouTimePickerProps) {
  const { t } = useKouLocale();
  const [open, setOpen] = useState(false);
  const parts = value ? value.split(":") : [];
  const columns = [
    { label: t("hour"), options: range(24, 1) },
    { label: t("minute"), options: range(60, minuteStep) },
    ...(seconds ? [{ label: t("second"), options: range(60, 1) }] : [])
  ];
  const set = (idx: number, next: string) => onChange(columns.map((_, i) => (i === idx ? next : parts[i] ?? "00")).join(":"));
  const finish = (next: string) => {
    onChange(next);
    setOpen(false);
  };
  const now = () => {
    const date = new Date();
    return [date.getHours(), date.getMinutes(), date.getSeconds()].slice(0, columns.length).map(two).join(":");
  };

  return (
    <PickerShell
      open={open}
      setOpen={setOpen}
      filled={value !== ""}
      text={value || (placeholder ?? t("pickTime"))}
      label={rest["aria-label"]}
      invalid={rest["aria-invalid"]}
      disabled={disabled}
      className={className}
      icon={
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="shrink-0" style={{ color: "var(--ink-3)" }}>
          <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.3" />
          <path d="M7 4v3.2l2 1.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      }
      footer={
        <>
          <KouButton size="sm" variant="ghost" onClick={() => finish(now())}>{t("now")}</KouButton>
          <KouButton size="sm" variant="ghost" disabled={value === ""} onClick={() => finish("")}>{t("clear")}</KouButton>
        </>
      }
    >
      <div className="kou-time">
        {columns.map((column, idx) => (
          <Column
            key={column.label}
            {...column}
            value={parts[idx]}
            autoFocus={idx === 0}
            onMove={(next) => set(idx, next)}
            onPick={(next) => {
              set(idx, next);
              if (idx === columns.length - 1) setOpen(false);
            }}
          />
        ))}
      </div>
    </PickerShell>
  );
}
