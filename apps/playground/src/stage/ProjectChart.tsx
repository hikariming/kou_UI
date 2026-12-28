import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { BASE, HORIZON_DAYS, TASKS, TEAMS, TODAY, WEEKS, chainOf, dateOf, teamLoad, type Plan } from "./project.ts";
import { useTween, type Spans } from "./useTween.ts";
import { monthNames } from "../i18n/dates.js";

const AXIS = 26;
const BAND_GAP = 7;
const LOAD_ROW = 15;

const spansOf = (plan: Plan): Spans =>
  Object.fromEntries(TASKS.map((task) => [task.id, [plan.slots[task.id].start, plan.slots[task.id].end] as const]));

/** Steps from the first task, used to time the ripple */
const DEPTH: Readonly<Record<string, number>> = (() => {
  const depth: Record<string, number> = {};
  for (const task of TASKS) depth[task.id] = 1 + Math.max(-1, ...task.after.map((id) => depth[id]));
  return depth;
})();
const DELAYS = Object.fromEntries(TASKS.map((task) => [task.id, DEPTH[task.id] * 70]));

/** First day of each month inside the plan */
const MONTHS = Array.from({ length: HORIZON_DAYS }, (_, day) => ({ day, date: dateOf(day) }))
  .filter(({ date }) => date.endsWith("-01"))
  .map(({ day, date }) => ({ day, label: monthNames()[Number(date.slice(0, 2)) - 1] }));

/** Rough width of a 12px label: Chinese characters are square, the rest about half as wide */
const textWidth = (text: string) => [...text].reduce((sum, char) => sum + (char > "\u2E7F" ? 12 : char === " " ? 3.5 : 7), 0);

/** Room the longest team name needs, whatever the language */
const TEAM_WIDTH = Math.max(...TEAMS.map((team) => textWidth(team.name))) + 10;

export interface ProjectChartProps {
  plan: Plan;
  /** Show moved tasks as a problem, with their old place outlined */
  alarmed: boolean;
  focusId: string | null;
  onFocus: (id: string | null) => void;
  /** A task was moved to start this many days later than now shown */
  onMove: (id: string, days: number) => void;
  onGrab: (id: string) => void;
}

/** Dependency chart: bars, the lines between them, the critical path and each team's load. */
export function ProjectChart({ plan, alarmed, focusId, onFocus, onMove, onGrab }: ProjectChartProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState(0);
  const [grabbed, setGrabbed] = useState<{ id: string; x: number } | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setBox(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const narrow = box < 520;
  const LABEL = narrow ? Math.min(72, Math.max(34, TEAM_WIDTH)) : Math.min(104, Math.max(48, TEAM_WIDTH));
  const ROW = narrow ? 21 : 27;
  const scale = Math.max(0, box - LABEL) / HORIZON_DAYS;
  const x = (day: number) => LABEL + day * scale;

  const tops = useMemo(() => {
    let top = AXIS;
    return TEAMS.map((team) => {
      const at = top;
      top += team.lines * ROW + BAND_GAP;
      return at;
    });
  }, [ROW]);
  const height = tops[tops.length - 1] + TEAMS[TEAMS.length - 1].lines * ROW + BAND_GAP;

  const target = useMemo(() => spansOf(plan), [plan]);
  const spans = useTween(target, DELAYS, grabbed !== null);
  const load = useMemo(() => teamLoad(plan), [plan]);
  const chain = useMemo(() => (focusId ? chainOf(focusId) : null), [focusId]);
  const middle = (task: (typeof TASKS)[number]) => tops[task.team] + task.line * ROW + ROW / 2;
  const isLate = (id: string) => alarmed && plan.slots[id].end > BASE.slots[id].end;
  const isCritical = (id: string) => plan.slots[id].slack === 0;

  const links = TASKS.flatMap((task) =>
    task.after.map((id) => {
      const from = TASKS.find((item) => item.id === id) ?? task;
      const tight = isCritical(id) && isCritical(task.id) && plan.slots[task.id].start <= plan.slots[id].end;
      return { key: `${id}-${task.id}`, from, task, tight, late: isLate(id) && isLate(task.id) };
    })
  ).sort((a, b) => Number(a.tight) - Number(b.tight));

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (!grabbed || scale === 0) return;
    onMove(grabbed.id, Math.round((e.clientX - grabbed.x) / scale / 7) * 7);
  };
  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    onGrab(id);
    onMove(id, e.key === "ArrowLeft" ? -7 : 7);
  };

  return (
    <div ref={boxRef} className="text-xs">
      <div className="plan-draw relative" style={{ height }}>
        {TEAMS.map((team, idx) => (
          <div
            key={team.name}
            className="absolute inset-x-0 font-medium"
            style={{ top: tops[idx] - BAND_GAP / 2, paddingTop: BAND_GAP / 2, height: team.lines * ROW + BAND_GAP, lineHeight: `${ROW}px`, color: "var(--ink-2)", borderTop: "1px solid var(--rule)" }}
          >
            <span className="block truncate pr-2" style={{ width: LABEL }}>{team.name}</span>
          </div>
        ))}
        {MONTHS.map((month) => (
          <div key={month.label} className="absolute top-0 bottom-0 pl-1.5 whitespace-nowrap" style={{ left: x(month.day), color: "var(--ink-3)", borderLeft: "1px solid var(--rule)" }}>
            {Math.abs(x(month.day) + 12 - x(TODAY)) > 34 ? month.label : null}
          </div>
        ))}

        <svg width={box} height={height} className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {links.map(({ key, from, task, tight, late }) => {
            const [x1, y1, x2, y2] = [x(spans[from.id][1]) - 1, middle(from), x(spans[task.id][0]) + 1, middle(task)];
            // Tasks that touch get a tight curve; ones that overlap need room to swing back
            const bend = x2 < x1 - 2 ? Math.min(28, 10 + (x1 - x2) * 0.3) : Math.max(5, Math.min(60, (x2 - x1) * 0.5));
            const lit = chain ? chain.has(from.id) && chain.has(task.id) : tight || late;
            return (
              <path
                key={key}
                d={`M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`}
                fill="none"
                stroke={late ? "var(--mark-alert)" : lit ? "var(--accent)" : "var(--rule-strong)"}
                strokeWidth={lit ? 1.5 : 1}
                style={{ opacity: chain && !lit ? 0.25 : 1, transition: "opacity 0.15s ease, stroke 0.3s ease" }}
              />
            );
          })}
        </svg>

        {TASKS.filter((task) => isLate(task.id)).map((task) => {
          const { start, end } = BASE.slots[task.id];
          return (
            <span
              key={task.id}
              aria-hidden="true"
              className="absolute"
              style={{ left: x(start), width: (end - start) * scale - 2, top: middle(task) - ROW / 2 + 3, height: ROW - 6, border: "1px dashed var(--ink-3)", borderRadius: "var(--chip-radius)", opacity: 0.55 }}
            />
          );
        })}

        {TASKS.map((task) => {
          const [start, end] = spans[task.id];
          const slot = plan.slots[task.id];
          const late = isLate(task.id);
          const done = slot.end <= TODAY;
          const critical = isCritical(task.id);
          const width = Math.max(3, (end - start) * scale - 2);
          const movable = BASE.slots[task.id].start >= TODAY;
          const progress = slot.start < TODAY && !done ? (TODAY - slot.start) / (slot.end - slot.start) : 0;
          const look: CSSProperties = late
            ? { backgroundColor: "color-mix(in srgb, var(--mark-alert) 24%, var(--vp-bg))", borderColor: "var(--mark-alert)", color: "var(--mark-alert)" }
            : done
              ? { backgroundColor: "var(--vp-hover)", borderColor: "transparent", color: "var(--ink-3)" }
              : critical
                ? { backgroundColor: "var(--accent)", borderColor: "var(--accent)", color: "var(--accent-fg)", fontWeight: 600 }
                : { backgroundColor: "var(--accent-soft)", borderColor: "color-mix(in srgb, var(--accent) 45%, transparent)", color: "var(--accent-ink)" };
          return (
            <button
              key={task.id}
              type="button"
              data-task={task.id}
              aria-label={`${task.name}，${dateOf(slot.start)} 到 ${dateOf(slot.end)}，${critical ? "在关键路径上" : `可以推迟 ${slot.slack} 天`}`}
              aria-disabled={!movable}
              onPointerEnter={(e) => e.pointerType === "mouse" && !grabbed && onFocus(task.id)}
              onPointerLeave={() => !grabbed && onFocus(null)}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && onFocus(task.id)}
              onBlur={() => onFocus(null)}
              onPointerDown={(e) => {
                if (!movable) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                setGrabbed({ id: task.id, x: e.clientX });
                onGrab(task.id);
                onFocus(task.id);
              }}
              onPointerMove={move}
              onPointerUp={() => setGrabbed(null)}
              onPointerCancel={() => setGrabbed(null)}
              onKeyDown={movable ? (e) => onKey(e, task.id) : undefined}
              className={`plan-task absolute px-1 overflow-hidden text-left whitespace-nowrap select-none ${movable ? "cursor-ew-resize" : "cursor-default"}`}
              style={{
                left: x(start),
                width,
                top: middle(task) - ROW / 2 + 3,
                height: ROW - 6,
                lineHeight: `${ROW - 8}px`,
                opacity: chain && !chain.has(task.id) ? 0.28 : 1,
                ...look
              }}
            >
              {progress > 0 ? (
                <span className="absolute left-0 bottom-0 h-0.5" style={{ width: `${progress * 100}%`, backgroundColor: "currentColor" }} />
              ) : null}
              {width >= textWidth(task.name) + 10 ? task.name : null}
            </button>
          );
        })}

        <span aria-hidden="true" className="absolute w-px pointer-events-none" style={{ left: x(TODAY), top: AXIS - 6, bottom: 0, backgroundColor: "var(--ink-1)" }} />
        <span aria-hidden="true" className="absolute -translate-x-1/2 px-1.5 py-px font-medium" style={{ left: x(TODAY), top: 1, backgroundColor: "var(--ink-1)", color: "var(--vp-bg)", borderRadius: "var(--chip-radius)" }}>
          今天
        </span>
        <LaunchMark left={x(Math.max(...Object.values(spans).map(([, end]) => end)))} late={alarmed && plan.launch > BASE.launch} />
      </div>

      <div className="hidden md:block pt-3" style={{ borderTop: "1px solid var(--rule)" }} role="img" aria-label="各团队每周的忙碌程度">
        {TEAMS.map((team, idx) => (
          <div key={team.name} className="flex items-center" style={{ height: LOAD_ROW }}>
            <span className="shrink-0 truncate pr-2" style={{ width: LABEL, color: "var(--ink-3)" }}>{team.name}</span>
            {load[idx].map((level, week) => (
              <span key={week} style={{ width: 7 * scale, height: LOAD_ROW - 3, paddingRight: 2 }}>
                <span className="block h-full" style={{ borderRadius: "var(--heat-radius)", backgroundColor: level === 0 ? "var(--vp-well)" : `var(--h${level})`, transition: `background-color 0.4s ease ${week * 12}ms` }} />
              </span>
            ))}
          </div>
        ))}
        <span className="sr-only">共 {WEEKS} 周</span>
      </div>
    </div>
  );
}

function LaunchMark({ left, late }: { left: number; late: boolean }) {
  const color = late ? "var(--mark-alert)" : "var(--accent)";
  return (
    <span aria-hidden="true" className="absolute pointer-events-none" style={{ left, top: AXIS - 6, bottom: 0, borderLeft: `1px dashed ${color}`, transition: "border-color 0.3s ease" }}>
      <span className="absolute -left-[5.5px] -top-1 w-2.5 h-2.5 rotate-45" style={{ backgroundColor: color, transition: "background-color 0.3s ease" }} />
      <span className="absolute left-2.5 -top-[7px] font-semibold whitespace-nowrap" style={{ color }}>上线</span>
    </span>
  );
}
