import { Plus } from "lucide-react";
import { KouButton } from "@kou-ui/react";
import { TODAY } from "../shared.js";
import { dayTitle, weekdayLetters } from "../../i18n/dates.js";

export interface CalendarEvent {
  date: string;
  title: string;
}

/** Small screens: the whole month at a glance, then the plan for one day. */
export function CalendarMobile({
  dates,
  events,
  selected,
  onSelect,
  onAdd
}: {
  /** One entry per cell, null outside the month */
  dates: readonly (string | null)[];
  events: readonly CalendarEvent[];
  selected: string;
  onSelect: (date: string) => void;
  onAdd: () => void;
}) {
  const plan = events.filter((event) => event.date === selected);
  return (
    <div className="sm:hidden">
      <div className="grid grid-cols-7 text-center text-sm">
        {weekdayLetters().map((day, i) => (
          <div key={i} className="pb-1 text-xs" style={{ color: "var(--ink-2)" }}>{day}</div>
        ))}
        {dates.map((date, i) => {
          if (date === null) return <span key={i} />;
          const count = events.filter((event) => event.date === date).length;
          const on = date === selected;
          return (
            <button
              key={date}
              type="button"
              aria-pressed={on}
              aria-label={`${date}${count > 0 ? `，${count} 个日程` : ""}`}
              onClick={() => onSelect(date)}
              className="h-12 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center kou-tabular"
                style={
                  on
                    ? { backgroundColor: "var(--accent)", color: "var(--accent-fg)", fontWeight: 600 }
                    : date === TODAY
                      ? { boxShadow: "inset 0 0 0 1px var(--accent-ink)", color: "var(--accent-ink)", fontWeight: 600 }
                      : undefined
                }
              >
                {Number(date.slice(8))}
              </span>
              <span className="w-1 h-1 rounded-full" style={{ backgroundColor: count > 0 ? "var(--accent-ink)" : "transparent" }} />
            </button>
          );
        })}
      </div>
      <div className="mt-4 pt-4" style={{ borderTop: "1px solid var(--rule)" }}>
        <div className="pb-1 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold kou-tabular">
            {dayTitle(selected)}
          </h2>
          <KouButton size="sm" icon={<Plus size={14} />} onClick={onAdd}>添加日程</KouButton>
        </div>
        {plan.map((event, i) => (
          <div key={i} className="py-3 flex items-center gap-3 text-sm" style={{ borderBottom: "1px solid var(--rule)" }}>
            <span className="w-0.5 h-5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
            {event.title}
          </div>
        ))}
        {plan.length === 0 ? <p className="py-3 text-[13px]" style={{ color: "var(--ink-2)" }}>这天没有日程</p> : null}
      </div>
    </div>
  );
}
