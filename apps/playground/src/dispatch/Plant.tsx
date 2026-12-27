import { useMemo } from "react";
import { MACHINES, ORDERS } from "./data.ts";
import {
  STAGES,
  STAGE_NAMES,
  chainOf,
  clock,
  endOf,
  type Downtime,
  type Op
} from "./engine.ts";

const NODE = 132;
const TRAVEL = 8;
const X = [12.5, 37.5, 62.5, 87.5];
const Y = [30, 76];

const placeOf = (machineId: string) => {
  const index = MACHINES.findIndex((m) => m.id === machineId);
  return { x: X[Math.floor(index / 2)], y: Y[index % 2] };
};

interface Parcel {
  orderId: string;
  from: string;
  to: string;
  progress: number;
}

/** Orders between two machines: on the way, or waiting for the next one. */
function parcelsAt(ops: readonly Op[], time: number): readonly Parcel[] {
  const parcels: Parcel[] = [];
  for (const orderId of new Set(ops.map((op) => op.orderId))) {
    const chain = chainOf(ops, orderId);
    const next = chain.findIndex((op) => op.start > time);
    const prev = chain[next - 1];
    if (next < 1 || endOf(prev) > time) continue;
    parcels.push({
      orderId,
      from: prev.machineId,
      to: chain[next].machineId,
      progress: Math.min(1, (time - endOf(prev)) / TRAVEL)
    });
  }
  return parcels;
}

export interface PlantProps {
  ops: readonly Op[];
  downs: readonly Downtime[];
  time: number;
  selectedOrder: string | null;
  selectedMachine: string | null;
  onSelectOrder: (id: string) => void;
  onSelectMachine: (id: string) => void;
}

export function Plant(props: PlantProps) {
  const { ops, downs, time, selectedOrder, selectedMachine } = props;
  const parcels = parcelsAt(ops, time);
  const route = useMemo(() => {
    const chain = selectedOrder ? chainOf(ops, selectedOrder) : [];
    return new Set(chain.slice(1).map((op, i) => `${chain[i].machineId}>${op.machineId}`));
  }, [ops, selectedOrder]);
  const lanes = STAGES.slice(1).flatMap((stage, i) =>
    MACHINES.filter((m) => m.stage === STAGES[i]).flatMap((from) =>
      MACHINES.filter((m) => m.stage === stage).map((to) => ({ from: from.id, to: to.id }))
    )
  );
  const waiting = new Map<string, number>();

  return (
    <div className="overflow-x-auto">
      <div className="relative min-w-[680px] h-[216px]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden="true">
          {lanes.map(({ from, to }) => {
            const a = placeOf(from);
            const b = placeOf(to);
            const active = route.has(`${from}>${to}`);
            return (
              <line
                key={`${from}${to}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                vectorEffect="non-scaling-stroke"
                stroke={active ? "var(--accent)" : "var(--rule-strong)"}
                strokeWidth={active ? 2 : 1}
              />
            );
          })}
        </svg>

        {STAGES.map((stage, i) => (
          <span
            key={stage}
            className="absolute top-0 -translate-x-1/2 text-xs"
            style={{ left: `${X[i]}%`, color: "var(--ink-3)" }}
          >
            {STAGE_NAMES[stage]}
          </span>
        ))}

        {parcels.map((parcel) => {
          const a = placeOf(parcel.from);
          const b = placeOf(parcel.to);
          const arrived = parcel.progress >= 1;
          const queue = arrived ? (waiting.get(parcel.to) ?? 0) : 0;
          if (arrived) waiting.set(parcel.to, queue + 1);
          const p = parcel.progress;
          // Moving to the machine above or below: travel through the gap between them
          const vertical = a.x === b.x && !arrived;
          const shift = vertical ? 0 : (NODE / 2 + 17) * (1 - 2 * p);
          const drop = vertical ? Math.sign(b.y - a.y) * 46 * (1 - 2 * p) : 0;
          const selected = parcel.orderId === selectedOrder;
          return (
            <button
              key={parcel.orderId}
              type="button"
              onClick={() => props.onSelectOrder(parcel.orderId)}
              title={`${parcel.orderId} ${arrived ? "等待加工" : "运送中"}`}
              aria-label={`${parcel.orderId} ${arrived ? "等待加工" : "运送中"}`}
              className="absolute z-10 w-7 h-5 -translate-x-1/2 -translate-y-1/2 text-xs leading-5 text-center kou-tabular cursor-pointer"
              style={{
                left: `calc(${a.x + (b.x - a.x) * p}% + ${shift}px)`,
                top: `calc(${a.y + (b.y - a.y) * p}% + ${((queue + 1) >> 1) * (queue % 2 ? 22 : -22) + drop}px)`,
                borderRadius: "var(--chip-radius)",
                backgroundColor: selected ? "var(--accent)" : "var(--vp-bg)",
                color: selected ? "var(--accent-fg)" : "var(--accent-ink)",
                border: "1px solid var(--accent)",
                transition: "left 0.12s linear, top 0.12s linear"
              }}
            >
              {parcel.orderId.slice(3)}
            </button>
          );
        })}

        {MACHINES.map((machine) => {
          const spot = placeOf(machine.id);
          const op = ops.find((o) => o.machineId === machine.id && o.start < time && endOf(o) > time);
          const down = downs.find((d) => d.machineId === machine.id && d.from <= time && d.until > time);
          const order = ORDERS.find((o) => o.id === op?.orderId);
          const progress = op ? ((time - op.start) / op.duration) * 100 : 0;
          const selected = selectedMachine === machine.id || (op && op.orderId === selectedOrder);
          return (
            <button
              key={machine.id}
              type="button"
              onClick={() => props.onSelectMachine(machine.id)}
              aria-pressed={selectedMachine === machine.id}
              className="absolute -translate-x-1/2 -translate-y-1/2 h-[68px] px-3 py-2 text-left text-xs cursor-pointer"
              style={{
                left: `${spot.x}%`,
                top: `${spot.y}%`,
                width: NODE,
                backgroundColor: "var(--vp-bg)",
                borderRadius: "var(--panel-radius)",
                border: `1px solid ${down ? "var(--mark-alert)" : selected ? "var(--ink-1)" : "var(--rule-strong)"}`,
                boxShadow: selected ? "0 0 0 1px var(--ink-1)" : undefined
              }}
            >
              <span className="flex justify-between gap-2">
                <span className="font-semibold kou-tabular">{machine.id}</span>
                <span style={{ color: down ? "var(--mark-alert)" : "var(--ink-3)" }}>
                  {down ? "停机" : op ? "运行" : "空闲"}
                </span>
              </span>
              <span className="block pt-0.5 truncate kou-tabular" style={{ color: "var(--ink-2)" }}>
                {down ? `预计 ${clock(down.until)} 修好` : op ? `${op.orderId} ${order?.name ?? ""}` : "等待工单"}
              </span>
              <span className="block mt-1.5 h-1 rounded-full overflow-hidden" style={{ backgroundColor: "var(--h1)" }}>
                <span className="block h-full" style={{ width: `${progress}%`, backgroundColor: "var(--accent)" }} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
