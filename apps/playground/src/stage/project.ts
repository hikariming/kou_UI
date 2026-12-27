/** Plan and scheduling rules for the project scene. Pure functions, no React. */

export interface Task {
  id: string;
  /** Index into TEAMS */
  team: number;
  /** Line inside the team's band. Tasks on one line always depend on each other, so they never overlap. */
  line: number;
  name: string;
  days: number;
  people: number;
  after: readonly string[];
}

export interface Team {
  name: string;
  lines: number;
  capacity: number;
}

export const TEAMS: readonly Team[] = [
  { name: "业务", lines: 2, capacity: 8 },
  { name: "平台", lines: 2, capacity: 9 },
  { name: "开发", lines: 3, capacity: 22 },
  { name: "数据", lines: 1, capacity: 6 },
  { name: "测试", lines: 2, capacity: 12 },
  { name: "上线", lines: 2, capacity: 10 }
];

const task = (id: string, team: number, line: number, name: string, days: number, people: number, after: string): Task => ({
  id,
  team,
  line,
  name,
  days,
  people,
  after: after === "" ? [] : after.split(" ")
});

/** Every task comes after the ones it depends on */
export const TASKS: readonly Task[] = [
  task("A1", 0, 0, "现状调研", 21, 6, ""),
  task("B1", 1, 0, "架构选型", 21, 4, ""),
  task("A2", 0, 0, "流程设计", 28, 5, "A1"),
  task("A3", 0, 1, "报表口径", 21, 3, "A1"),
  task("B2", 1, 0, "环境搭建", 21, 4, "B1"),
  task("B3", 1, 1, "安全方案", 28, 3, "B1"),
  task("D1", 3, 0, "数据盘点", 28, 4, "A1"),
  task("A4", 0, 0, "业务规则", 21, 6, "A2"),
  task("B4", 1, 0, "性能调优", 21, 5, "B2"),
  task("E1", 4, 0, "测试方案", 21, 4, "A2"),
  task("C1", 2, 0, "主数据", 28, 6, "A2 B2"),
  task("B5", 1, 0, "安全加固", 28, 6, "B3 B4"),
  task("C2", 2, 1, "订单与合同", 42, 8, "A4 B2"),
  task("C3", 2, 2, "财务核算", 42, 7, "A4 A3"),
  task("F1", 5, 0, "培训材料", 28, 3, "A4"),
  task("C4", 2, 0, "接口开发", 35, 6, "C1"),
  task("D2", 3, 0, "迁移脚本", 35, 5, "D1 C1"),
  task("D3", 3, 0, "演练 1", 14, 6, "D2"),
  task("C5", 2, 0, "系统联调", 21, 14, "C2 C3 C4"),
  task("F3", 5, 0, "切换方案", 21, 4, "D3 F1"),
  task("D4", 3, 0, "演练 2", 14, 6, "D3 C5"),
  task("E4", 4, 1, "安全测试", 21, 4, "B5 C5"),
  task("E2", 4, 0, "集成测试", 28, 7, "C5 D3 E1"),
  task("E3", 4, 0, "压力测试", 21, 5, "E2 B4"),
  task("E5", 4, 1, "用户验收", 21, 6, "E2 D4 E4"),
  task("F2", 5, 1, "用户培训", 21, 5, "E2 F1"),
  task("F4", 5, 0, "试运行", 21, 9, "E3 E4 E5 F2 F3")
];

export const WEEKS = 34;
export const HORIZON_DAYS = WEEKS * 7;
/** The plan starts on Monday 4 January 2027 and is ten weeks in */
export const TODAY = 70;
const START = Date.UTC(2027, 0, 4);
const DAY_MS = 86_400_000;

export function dateOf(day: number): string {
  const date = new Date(START + day * DAY_MS);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export interface Change {
  /** Days a task starts later than it could */
  wait?: Readonly<Record<string, number>>;
  /** Days added to, or taken off, a task */
  extra?: Readonly<Record<string, number>>;
  /** Days a task may start before the ones it depends on are finished */
  overlap?: Readonly<Record<string, number>>;
}

export interface Slot {
  start: number;
  end: number;
  /** Days it can slip before the launch moves */
  slack: number;
}

export interface Plan {
  slots: Readonly<Record<string, Slot>>;
  launch: number;
}

/** Earliest start for every task, then how much room each one has. */
export function schedule(change: Change = {}): Plan {
  const start: Record<string, number> = {};
  const end: Record<string, number> = {};
  const lead = (id: string) => change.overlap?.[id] ?? 0;
  for (const item of TASKS) {
    const ready = Math.max(0, ...item.after.map((id) => end[id] - lead(item.id)));
    start[item.id] = ready + (change.wait?.[item.id] ?? 0);
    end[item.id] = start[item.id] + item.days + (change.extra?.[item.id] ?? 0);
  }
  const launch = Math.max(...Object.values(end));
  const latestEnd: Record<string, number> = {};
  for (const item of TASKS.toReversed()) {
    const limits = TASKS.filter((next) => next.after.includes(item.id)).map(
      (next) => latestEnd[next.id] - (end[next.id] - start[next.id]) - (change.wait?.[next.id] ?? 0) + lead(next.id)
    );
    latestEnd[item.id] = Math.min(launch, ...limits);
  }
  const slots = Object.fromEntries(
    TASKS.map((item) => [item.id, { start: start[item.id], end: end[item.id], slack: latestEnd[item.id] - end[item.id] }])
  );
  return { slots, launch };
}

export const BASE = schedule();

/** The bad news in the story: one task needs three more weeks */
export const LATE_TASK = "C2";
export const LATE_DAYS = 21;

export interface Remedy {
  id: string;
  name: string;
  text: string;
  change: Change;
}

const late = { [LATE_TASK]: LATE_DAYS };

export const REMEDIES: readonly Remedy[] = [
  { id: "wait", name: "照常等待", text: "后面的任务顺延", change: { extra: late } },
  { id: "staff", name: "增加人手", text: "联调和测试各快一周", change: { extra: { ...late, C5: -7, E2: -7 } } },
  {
    id: "parallel",
    name: "并行推进",
    text: "测试提前两周进场",
    change: { extra: { ...late, F4: -7 }, overlap: { E2: 14, E4: 14 } }
  }
];

export const BEST_REMEDY = REMEDIES[2];

/** A task, everything it waits for and everything that waits for it */
export function chainOf(id: string): ReadonlySet<string> {
  const chain = new Set([id]);
  const before = (from: string) => {
    for (const dep of TASKS.find((item) => item.id === from)?.after ?? []) {
      chain.add(dep);
      before(dep);
    }
  };
  const behind = (from: string) => {
    for (const next of TASKS) {
      if (!next.after.includes(from)) continue;
      chain.add(next.id);
      behind(next.id);
    }
  };
  before(id);
  behind(id);
  return chain;
}

/** How busy each team is per week, from 0 to 5. Shorter tasks need more people at once. */
export function teamLoad(plan: Plan): readonly (readonly number[])[] {
  return TEAMS.map((team, idx) =>
    Array.from({ length: WEEKS }, (_, week) => {
      const from = week * 7;
      let people = 0;
      for (const item of TASKS) {
        if (item.team !== idx) continue;
        const { start, end } = plan.slots[item.id];
        const days = Math.max(0, Math.min(end, from + 7) - Math.max(start, from));
        people += (item.people * Math.max(1, item.days / (end - start)) * days) / 7;
      }
      return people === 0 ? 0 : Math.min(5, Math.max(1, Math.ceil((people / team.capacity) * 5)));
    })
  );
}
