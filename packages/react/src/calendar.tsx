import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useKouLocale } from "./locale-context.js";

const pad = (value: number) => String(value).padStart(2, "0");
const toIso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const fromIso = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
};
const addDays = (iso: string, days: number) => {
  const date = fromIso(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
};
/** Same day in another month, or that month's last day */
const addMonths = (iso: string, months: number) => {
  const date = fromIso(iso);
  const last = new Date(date.getFullYear(), date.getMonth() + months + 1, 0);
  return toIso(new Date(last.getFullYear(), last.getMonth(), Math.min(date.getDate(), last.getDate())));
};

export const todayIso = () => toIso(new Date());

export interface KouCalendarProps {
  /** YYYY-MM-DD, or an empty string. In a range this is the first day. */
  value: string;
  /** Last day of a range. Leave out to pick a single day. */
  end?: string;
  onChange: (iso: string) => void;
  /** Earliest and latest day that can be picked */
  min?: string;
  max?: string;
  autoFocus?: boolean;
}

/** One month of days. Arrow keys move by day and week, Page Up and Page Down by month. */
export function KouCalendar({ value, end, onChange, min, max, autoFocus = false }: KouCalendarProps) {
  const { t, months: monthNames, weekdays, formatDay, formatMonth, formatYear } = useKouLocale();
  const today = todayIso();
  const [cursor, setCursor] = useState(end || value || today);
  const [months, setMonths] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef(autoFocus);
  const lastValue = useRef(value);

  // Follow a value that was changed from outside
  if (value !== lastValue.current) {
    lastValue.current = value;
    if (value && value.slice(0, 7) !== cursor.slice(0, 7) && !end) setCursor(value);
  }

  useEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    gridRef.current?.querySelector<HTMLElement>("[tabindex='0']")?.focus({ preventScroll: true });
  }, [cursor, months]);

  const shown = fromIso(cursor);
  const year = shown.getFullYear();
  const month = shown.getMonth();
  const first = `${year}-${pad(month + 1)}-01`;
  const start = addDays(first, -((fromIso(first).getDay() + 6) % 7));
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const blocked = (iso: string) => (min !== undefined && min !== "" && iso < min) || (max !== undefined && max !== "" && iso > max);

  // While the second day is still open, preview the range up to the pointer
  const ranged = end !== undefined;
  const other = end || (ranged && value ? (hover ?? value) : value);
  const [from, to] = value <= other ? [value, other] : [other, value];

  const onKeyDown = (e: KeyboardEvent) => {
    const steps: Record<string, () => string> = {
      ArrowLeft: () => addDays(cursor, -1),
      ArrowRight: () => addDays(cursor, 1),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      PageUp: () => addMonths(cursor, -1),
      PageDown: () => addMonths(cursor, 1)
    };
    const next = steps[e.key]?.();
    if (!next) return;
    e.preventDefault();
    focusNext.current = true;
    setHover(next);
    setCursor(next);
  };

  const arrow = (label: string, delta: number, path: string) => (
    <button type="button" aria-label={label} onClick={() => setCursor(addMonths(cursor, months ? delta * 12 : delta))} className="kou-btn-ghost kou-touch w-7 h-7 inline-flex items-center justify-center cursor-pointer">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d={path} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );

  return (
    <div className="kou-calendar w-[252px] select-none text-[13px]">
      <div className="pb-2 flex items-center">
        <button type="button" aria-expanded={months} onClick={() => setMonths(!months)} className="kou-btn-ghost kou-touch mr-auto px-2 h-7 font-semibold kou-tabular cursor-pointer" style={{ color: "var(--ink-1)" }}>
          {months ? formatYear(year) : formatMonth(year, month)}
        </button>
        {arrow(months ? t("previousYear") : t("previousMonth"), -1, "M8.5 3.5L5 7l3.5 3.5")}
        {arrow(months ? t("nextYear") : t("nextMonth"), 1, "M5.5 3.5L9 7l-3.5 3.5")}
      </div>
      {months ? (
        <div className="h-[244px] grid grid-cols-3 gap-1">
          {monthNames.map((name, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === month}
              onClick={() => {
                setCursor(addMonths(cursor, i - month));
                setMonths(false);
              }}
              className="kou-day"
            >
              <span>{name}</span>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div aria-hidden="true" className="h-7 grid grid-cols-7 items-center text-center text-xs" style={{ color: "var(--ink-3)" }}>
            {weekdays.map((day, i) => <span key={i}>{day}</span>)}
          </div>
          <div ref={gridRef} role="group" aria-label={formatMonth(year, month)} className="grid grid-cols-7" onKeyDown={onKeyDown} onPointerLeave={() => setHover(null)}>
            {days.map((iso) => {
              const picked = value !== "" && (iso === from || iso === to);
              const inside = ranged && value !== "" && from !== to && iso >= from && iso <= to;
              return (
                <button
                  key={iso}
                  type="button"
                  aria-label={formatDay(iso)}
                  aria-pressed={picked}
                  aria-current={iso === today ? "date" : undefined}
                  tabIndex={iso === cursor ? 0 : -1}
                  disabled={blocked(iso)}
                  data-outside={iso.slice(0, 7) !== cursor.slice(0, 7) || undefined}
                  data-range={inside ? (iso === from ? "start" : iso === to ? "end" : "middle") : undefined}
                  onPointerEnter={() => setHover(iso)}
                  onClick={() => {
                    setCursor(iso);
                    onChange(iso);
                  }}
                  className="kou-day h-9"
                >
                  <span className="kou-tabular">{Number(iso.slice(8))}</span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
