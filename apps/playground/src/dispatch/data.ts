import { scheduleOrder, type Machine, type Op, type Order } from "./engine.ts";

export const MACHINES: readonly Machine[] = [
  { id: "C-01", name: "切割机 C-01", stage: "cut" },
  { id: "C-02", name: "切割机 C-02", stage: "cut" },
  { id: "A-07", name: "冲压机 A-07", stage: "press" },
  { id: "A-08", name: "冲压机 A-08", stage: "press" },
  { id: "W-03", name: "焊接站 W-03", stage: "weld" },
  { id: "W-04", name: "焊接站 W-04", stage: "weld" },
  { id: "M-05", name: "装配线 M-05", stage: "assemble" },
  { id: "M-06", name: "装配线 M-06", stage: "assemble" }
];

/** The demo opens at 14:32 */
export const START_TIME = 392;
export const REPAIR_MINUTES = 90;

const NAMES = ["支架", "底座", "护罩", "导轨", "面板", "连接件", "托架", "机柜"];
const QTY = [240, 180, 320, 200, 260, 380, 160, 300, 220, 280, 340, 200, 240, 360, 180, 260];
/** Spare minutes between the planned finish and the due time; one order is late from the start */
const SLACK = [90, 60, 80, 70, 90, 60, 80, 50, 40, 70, 25, 60, 35, -20, 50, 45];
const PRIORITY = [2, 3, 1, 2, 3, 2, 1, 3, 2, 1, 2, 3, 1, 3, 2, 1] as const;

function minutesFor(qty: number): Order["minutes"] {
  const round = (value: number) => Math.round(value / 5) * 5;
  return {
    cut: round(qty * 0.2 + 15),
    press: round(qty * 0.24 + 15),
    weld: round(qty * 0.28 + 15),
    assemble: round(qty * 0.26 + 15)
  };
}

function build() {
  let ops: readonly Op[] = [];
  const orders: Order[] = [];
  QTY.forEach((qty, i) => {
    const draft: Order = {
      id: `WO-${201 + i}`,
      name: NAMES[i % NAMES.length],
      qty,
      due: 0,
      priority: PRIORITY[i],
      minutes: minutesFor(qty)
    };
    ops = scheduleOrder(ops, draft, i * 30, MACHINES, []);
    const finish = Math.max(...ops.filter((op) => op.orderId === draft.id).map((op) => op.start + op.duration));
    orders.push({ ...draft, due: finish + SLACK[i] });
  });
  return { ops, orders };
}

const planned = build();

export const INITIAL_OPS = planned.ops;

/** Orders waiting to be scheduled */
const WAITING: readonly Order[] = [
  { id: "WO-217", name: "急件支架", qty: 60, due: 780, priority: 1, minutes: minutesFor(60) },
  { id: "WO-218", name: "滑轨", qty: 100, due: 960, priority: 2, minutes: minutesFor(100) },
  { id: "WO-219", name: "备用面板", qty: 80, due: 1060, priority: 3, minutes: minutesFor(80) }
];

export const ORDERS: readonly Order[] = [...planned.orders, ...WAITING];
