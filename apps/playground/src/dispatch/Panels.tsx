import { useMemo, type ReactNode } from "react";
import {
  KouAlert,
  KouButton,
  KouChip,
  KouLineChart,
  KouProgress
} from "@kou-ui/react";
import { INITIAL_OPS, MACHINES, ORDERS } from "./data.ts";
import {
  STAGE_NAMES,
  bestPlan,
  chainOf,
  clock,
  endOf,
  finishOf,
  outputAt,
  type Downtime,
  type Op,
  type RecoveryPlan
} from "./engine.ts";

const PRIORITY = { 1: "急单", 2: "普通", 3: "可延后" } as const;

function Heading({ title, onClose, children }: { title: string; onClose?: () => void; children?: ReactNode }) {
  return (
    <div className="pb-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        {onClose ? <KouButton size="sm" variant="ghost" onClick={onClose}>关闭</KouButton> : null}
      </div>
      {children}
    </div>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="py-2 flex justify-between gap-4" style={{ borderBottom: "1px solid var(--rule)" }}>
      <span style={{ color: "var(--ink-2)" }}>{label}</span>
      <span className="font-medium kou-tabular">{children}</span>
    </div>
  );
}

function stepState(op: Op, time: number) {
  if (endOf(op) <= time) return "已完成";
  return op.start < time ? "进行中" : "未开始";
}

export function OrderPanel({
  orderId,
  ops,
  time,
  editable,
  onClose,
  onNudge,
  onSwitch
}: {
  orderId: string;
  ops: readonly Op[];
  time: number;
  editable: boolean;
  onClose: () => void;
  onNudge: (op: Op, minutes: number) => void;
  onSwitch: (op: Op) => void;
}) {
  const order = ORDERS.find((item) => item.id === orderId);
  const chain = chainOf(ops, orderId);
  if (!order) return null;
  const finish = chain.length > 0 ? finishOf(ops, orderId) : null;
  const late = finish !== null && finish > order.due;
  return (
    <>
      <Heading title={`${order.id} ${order.name}`} onClose={onClose} />
      <Fact label="数量">{order.qty} 件</Fact>
      <Fact label="优先级">{PRIORITY[order.priority]}</Fact>
      <Fact label="交期">{clock(order.due)}</Fact>
      <Fact label="预计完成">
        {finish === null ? "还没排产" : (
          <span style={late ? { color: "var(--mark-alert)" } : undefined}>
            {clock(finish)}{late ? `，晚 ${finish - order.due} 分钟` : ""}
          </span>
        )}
      </Fact>
      <h3 className="pt-6 pb-1 font-semibold">工序</h3>
      <ol className="list-none">
        {chain.map((op) => {
          const canMove = editable && op.start >= time;
          return (
            <li key={op.id} className="py-3" style={{ borderBottom: "1px solid var(--rule)" }}>
              <div className="flex justify-between gap-3">
                <span className="font-medium">
                  {STAGE_NAMES[op.stage]} <span className="font-normal kou-tabular" style={{ color: "var(--ink-2)" }}>{op.machineId}</span>
                </span>
                <span style={{ color: "var(--ink-2)" }}>{stepState(op, time)}</span>
              </div>
              <div className="kou-tabular" style={{ color: "var(--ink-2)" }}>
                {clock(op.start)}–{clock(endOf(op))}，{op.duration} 分钟
              </div>
              {canMove ? (
                <div className="pt-2 flex flex-wrap gap-1.5">
                  <KouButton size="sm" disabled={op.start - 15 < time} onClick={() => onNudge(op, -15)}>提前 15 分</KouButton>
                  <KouButton size="sm" onClick={() => onNudge(op, 15)}>推后 15 分</KouButton>
                  <KouButton size="sm" onClick={() => onSwitch(op)}>换设备</KouButton>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </>
  );
}

export function MachinePanel({
  machineId,
  ops,
  downs,
  time,
  canFail,
  onClose,
  onSelectOrder,
  onFail
}: {
  machineId: string;
  ops: readonly Op[];
  downs: readonly Downtime[];
  time: number;
  canFail: boolean;
  onClose: () => void;
  onSelectOrder: (id: string) => void;
  onFail: (id: string) => void;
}) {
  const machine = MACHINES.find((item) => item.id === machineId);
  const down = downs.find((d) => d.machineId === machineId && d.from <= time && d.until > time);
  const queue = ops.filter((op) => op.machineId === machineId && endOf(op) > time).sort((a, b) => a.start - b.start);
  return (
    <>
      <Heading title={machine?.name ?? machineId} onClose={onClose} />
      {down ? <KouAlert tone="error" title={`停机中，预计 ${clock(down.until)} 修好`} /> : null}
      <Fact label="后面还有">{queue.length} 道工序</Fact>
      <Fact label="剩余工作">{Math.round(queue.reduce((sum, op) => sum + endOf(op) - Math.max(op.start, time), 0))} 分钟</Fact>
      <h3 className="pt-6 pb-1 font-semibold">接下来</h3>
      {queue.slice(0, 6).map((op) => (
        <button
          key={op.id}
          type="button"
          onClick={() => onSelectOrder(op.orderId)}
          className="w-full py-2.5 flex justify-between gap-3 text-left kou-tabular cursor-pointer hover:bg-[var(--vp-hover)]"
          style={{ borderBottom: "1px solid var(--rule)" }}
        >
          <span className="font-medium">{op.orderId}</span>
          <span style={{ color: "var(--ink-2)" }}>{clock(op.start)}–{clock(endOf(op))}</span>
        </button>
      ))}
      {queue.length === 0 ? <p className="py-2" style={{ color: "var(--ink-2)" }}>没有工序了</p> : null}
      {canFail && !down ? <div className="pt-5"><KouButton onClick={() => onFail(machineId)}>模拟这台停机</KouButton></div> : null}
    </>
  );
}

export function RecoveryPanel({
  plans,
  machineId,
  affected,
  previewId,
  onPreview
}: {
  plans: readonly RecoveryPlan[];
  machineId: string;
  affected: number;
  previewId: string | null;
  onPreview: (plan: RecoveryPlan) => void;
}) {
  const best = bestPlan(plans);
  return (
    <>
      <Heading title={`${machineId} 停机`}>
        <p className="pt-1" style={{ color: "var(--ink-2)" }}>
          {affected} 道工序受影响，时间已暂停。点一个方案，先看效果再确认。
        </p>
      </Heading>
      <div className="space-y-3">
        {plans.map((plan) => (
          <button
            key={plan.id}
            type="button"
            disabled={!plan.valid}
            aria-pressed={previewId === plan.id}
            onClick={() => onPreview(plan)}
            className="w-full p-4 text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[var(--vp-hover)]"
            style={{
              borderRadius: "var(--panel-radius)",
              border: `1px solid ${previewId === plan.id ? "var(--accent)" : "var(--rule-strong)"}`,
              boxShadow: previewId === plan.id ? "0 0 0 1px var(--accent)" : undefined
            }}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">{plan.name}</span>
              {best?.id === plan.id ? <KouChip>推荐</KouChip> : null}
            </span>
            <span className="block pt-1" style={{ color: "var(--ink-2)" }}>{plan.text}</span>
            {plan.valid ? (
              <span className="pt-3 flex items-baseline gap-5 kou-tabular">
                <span><span className="text-xl font-semibold">{plan.metrics.rate}%</span> 准时</span>
                <span style={{ color: "var(--ink-2)" }}>延误 {plan.metrics.late.length} 张</span>
                <span style={{ color: "var(--ink-2)" }}>改动 {plan.moved} 处</span>
              </span>
            ) : <span className="block pt-3">今天排不下</span>}
          </button>
        ))}
      </div>
    </>
  );
}

export function SummaryPanel({ ops, time }: { ops: readonly Op[]; time: number }) {
  const hour = Math.floor(time / 60);
  const chart = useMemo(() => {
    const hours = Array.from({ length: Math.max(2, hour + 1) }, (_, i) => i * 60);
    return {
      labels: hours.map(clock),
      series: [
        { name: "实际", values: hours.map((t) => outputAt(ops, ORDERS, t)) },
        { name: "原计划", values: hours.map((t) => outputAt(INITIAL_OPS, ORDERS, t)) }
      ]
    };
  }, [ops, hour]);
  return (
    <>
      <Heading title="今日产量" />
      <KouLineChart title="今天每小时累计产量，实际和原计划" labels={chart.labels} series={chart.series} height={200} />
      <h3 className="pt-7 pb-3 font-semibold">设备利用率</h3>
      <div className="space-y-2.5">
        {MACHINES.map((machine) => {
          const busy = ops
            .filter((op) => op.machineId === machine.id)
            .reduce((sum, op) => sum + Math.max(0, Math.min(op.duration, time - op.start)), 0);
          return (
            <div key={machine.id} className="grid grid-cols-[52px_1fr] items-center">
              <span className="kou-tabular">{machine.id}</span>
              <KouProgress label={`${machine.name}利用率`} value={time > 0 ? Math.round((busy / time) * 100) : 0} />
            </div>
          );
        })}
      </div>
    </>
  );
}
