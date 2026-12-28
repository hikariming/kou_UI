import { factory, machine, robotArm, conveyor, agv, forklift, warehouse, gauge, valve, pump, motor, bearing, gear, press, weld, sensor, controller, caliper } from "./industry.js";
import { gantt, milestone, criticalPath, kanban, wbs, burndown, sprint, timesheet, workload, risk, dependency, delivery, approval, ticket, portfolio, change } from "./project.js";
import { funds, ledger, invoice, bank, vault, card, transfer, budget, candlestick, returns, balance, tax, contract, audit, compliance, reconcile } from "./finance.js";
import type { KouIconData } from "./types.js";

export interface KouIconSet {
  id: "industry" | "project" | "finance";
  icons: readonly KouIconData[];
}

/** Every icon by field, for icon pickers. Import single icons when you only need a few. */
export const KOU_ICON_SETS: readonly KouIconSet[] = [
  { id: "industry", icons: [factory, machine, robotArm, conveyor, agv, forklift, warehouse, gauge, valve, pump, motor, bearing, gear, press, weld, sensor, controller, caliper] },
  { id: "project", icons: [gantt, milestone, criticalPath, kanban, wbs, burndown, sprint, timesheet, workload, risk, dependency, delivery, approval, ticket, portfolio, change] },
  { id: "finance", icons: [funds, ledger, invoice, bank, vault, card, transfer, budget, candlestick, returns, balance, tax, contract, audit, compliance, reconcile] }
];
