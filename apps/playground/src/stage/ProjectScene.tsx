import { useEffect, useMemo, useRef, useState } from "react";
import { KouButton } from "@kou-ui/react";
import { ProjectChart } from "./ProjectChart.js";
import {
  BASE,
  BEST_REMEDY,
  HORIZON_DAYS,
  LATE_DAYS,
  LATE_TASK,
  REMEDIES,
  TASKS,
  TODAY,
  dateOf,
  schedule,
  type Change,
  type Remedy
} from "./project.ts";
import type { SceneProps } from "./scene.ts";
import { useCount } from "./useCount.ts";

type Phase = "plan" | "late" | "solve" | "done";

/** [what happens next, how long this stays] */
const STORY: Readonly<Record<Phase, { next: Phase | null; ms: number }>> = {
  plan: { next: "late", ms: 2400 },
  late: { next: "solve", ms: 2700 },
  solve: { next: "done", ms: 2500 },
  done: { next: null, ms: 1900 }
};
export const PROJECT_MS = Object.values(STORY).reduce((sum, step) => sum + step.ms, 0);

const nameOf = (id: string) => TASKS.find((task) => task.id === id)?.name ?? id;
const LATE_CHANGE: Change = { extra: { [LATE_TASK]: LATE_DAYS } };
const OUTCOMES = REMEDIES.map((remedy) => ({ remedy, delay: schedule(remedy.change).launch - BASE.launch }));

/** A core system launch across six teams. One task slips, the launch follows, then the plan is mended. */
export function ProjectScene({ active, playing, auto, run, onTakeOver, onDone }: SceneProps) {
  const [phase, setPhase] = useState<Phase>("plan");
  const [remedy, setRemedy] = useState<Remedy | null>(null);
  const [wait, setWait] = useState<Readonly<Record<string, number>>>({});
  const [movedId, setMovedId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const grabbedWait = useRef(0);

  const troubled = phase !== "plan";
  const change = useMemo<Change>(
    () => ({ ...(remedy?.change ?? (troubled ? LATE_CHANGE : {})), wait }),
    [remedy, troubled, wait]
  );
  const plan = useMemo(() => schedule(change), [change]);
  const delay = plan.launch - BASE.launch;
  const shownLaunch = useCount(plan.launch, 900);
  const followers = TASKS.filter((task) => task.id !== LATE_TASK && plan.slots[task.id].end > BASE.slots[task.id].end).length;

  const reset = () => {
    setPhase("plan");
    setRemedy(null);
    setWait({});
    setMovedId(null);
    setFocusId(null);
  };
  // Reset before drawing, so the chart starts from the original plan
  const [seenRun, setSeenRun] = useState(run);
  if (seenRun !== run) {
    setSeenRun(run);
    if (active) reset();
  }

  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      const { next } = STORY[phase];
      if (next === null) return done.current();
      if (next === "solve") setRemedy(BEST_REMEDY);
      setPhase(next);
    }, STORY[phase].ms);
    return () => window.clearTimeout(timer);
  }, [playing, phase]);

  const grab = (id: string) => {
    onTakeOver();
    setMovedId(id);
    grabbedWait.current = wait[id] ?? 0;
  };
  const move = (id: string, days: number) => {
    let next = Math.max(0, grabbedWait.current + days);
    // The chart ends somewhere, so a task stops where the launch would leave it
    while (next > 0 && schedule({ ...change, wait: { ...wait, [id]: next } }).launch > HORIZON_DAYS) next -= 7;
    setWait((prev) => ({ ...prev, [id]: next }));
  };

  const moved = movedId !== null && (wait[movedId] ?? 0) > 0 ? movedId : null;
  const outcome = delay > 0 ? `上线晚 ${delay} 天` : "上线日期不变";
  const story = moved
    ? `${nameOf(moved)}推迟 ${wait[moved]} 天，${outcome}`
    : remedy
      ? `${remedy.name}：${remedy.text}，${outcome}`
      : troubled
        ? `${nameOf(LATE_TASK)}要多做 ${LATE_DAYS} 天，${followers} 项工作跟着延后`
        : "核心系统上线，6 个团队，27 项工作";
  const alarmed = delay > 0;
  const critical = TASKS.filter((task) => plan.slots[task.id].slack === 0).length;

  return (
    <section aria-label="项目管理演示">
      <header className="min-h-14 px-5 py-2 flex items-center gap-3 sm:gap-4 text-[13px]" style={{ borderBottom: "1px solid var(--rule)" }}>
        <span className="w-12 text-base font-semibold kou-tabular">{`W${TODAY / 7 + 1}`}</span>
        <span className="w-2 h-2 shrink-0 rounded-full" style={{ backgroundColor: alarmed ? "var(--mark-alert)" : "var(--accent)" }} />
        <span className="flex-1 min-w-0 truncate" style={{ color: alarmed ? "var(--mark-alert)" : "var(--ink-1)" }}>{story}</span>
        {!auto && (moved || troubled) ? <KouButton size="sm" variant="ghost" onClick={reset}>还原计划</KouButton> : null}
      </header>

      <div className="flex flex-col lg:flex-row">
        <aside className="lg:order-2 lg:w-[272px] shrink-0 p-5 flex flex-col gap-5 text-[13px]" style={{ borderLeft: "1px solid var(--rule)" }}>
          <div>
            <div className="flex justify-between gap-3" style={{ color: "var(--ink-2)" }}>
              预计上线
              <span style={{ color: alarmed ? "var(--mark-alert)" : "var(--ink-2)" }}>{alarmed ? `晚 ${delay} 天` : "按时"}</span>
            </div>
            <div className="mt-1 stage-number kou-tabular" style={{ color: alarmed ? "var(--mark-alert)" : "var(--ink-1)" }}>
              {dateOf(shownLaunch)}
            </div>
          </div>
          <div className="hidden lg:block min-h-[238px]">
            {troubled ? (
              <div className="space-y-2">
                {OUTCOMES.map(({ remedy: option, delay: days }) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={remedy?.id === option.id}
                    onClick={() => {
                      onTakeOver();
                      setWait({});
                      setMovedId(null);
                      setRemedy(option);
                    }}
                    className="stage-plan"
                  >
                    <span className="flex justify-between gap-3 font-medium">
                      {option.name}
                      <span className="kou-tabular">{days > 0 ? `+${days} 天` : "按时"}</span>
                    </span>
                    <span className="flex justify-between gap-3 text-xs" style={{ color: "var(--ink-2)" }}>
                      {option.text}
                      {option.id === BEST_REMEDY.id ? <span>推荐</span> : null}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <dl>
                {[
                  ["关键路径", `${critical} 项`],
                  ["已完成", `${TASKS.filter((task) => plan.slots[task.id].end <= TODAY).length} / ${TASKS.length}`],
                  ["距离上线", `${plan.launch - TODAY} 天`]
                ].map(([label, value]) => (
                  <div key={label} className="py-2.5 flex justify-between" style={{ borderBottom: "1px solid var(--rule)" }}>
                    <dt style={{ color: "var(--ink-2)" }}>{label}</dt>
                    <dd className="font-medium kou-tabular">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <p className="hidden lg:block mt-auto text-xs" style={{ color: "var(--ink-3)" }}>
            {auto ? "往右拖一项工作，看上线日期怎么变" : "已暂停，由你操作"}
          </p>
        </aside>
        <div key={run} className="flex-1 min-w-0 px-5 pt-4 pb-4">
          <ProjectChart plan={plan} alarmed={alarmed} focusId={focusId} onFocus={setFocusId} onMove={move} onGrab={grab} />
        </div>
      </div>
    </section>
  );
}
