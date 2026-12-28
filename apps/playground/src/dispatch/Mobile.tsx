import type { ReactNode } from "react";
import { Ellipsis, ListPlus, Moon, Pause, Play, Redo2, RotateCcw, Search, Sun, TriangleAlert, Undo2 } from "lucide-react";
import { KouBrandMark, KouButton, KouDropdown, KouSegmented, useKouTheme, type KouDropdownItem } from "@kou-ui/react";
import { SPEEDS, type TopBarProps } from "./Bars.js";
import { clock, type Order } from "./engine.ts";

const ICON = "kou-btn-ghost kou-touch w-10 h-10 inline-flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed";

/** Two rows: where you are, and the clock. The rest sits behind the menu. */
export function MobileTopBar(props: TopBarProps) {
  const { mode, setMode } = useKouTheme();
  const { metrics, nextMetrics } = props;
  const changed = nextMetrics !== null && nextMetrics.rate !== metrics.rate;
  const items: KouDropdownItem[] = [
    ...(props.canRedo ? [{ id: "redo", label: "重做", icon: <Redo2 size={16} />, onSelect: props.onRedo }] : []),
    { id: "search", label: "搜索工单或设备", icon: <Search size={16} />, onSelect: props.onSearch },
    { id: "reset", label: "重新开始", icon: <RotateCcw size={16} />, onSelect: props.onReset },
    {
      id: "mode",
      label: mode === "dark" ? "切换到亮色" : "切换到暗色",
      icon: mode === "dark" ? <Sun size={16} /> : <Moon size={16} />,
      onSelect: () => setMode(mode === "dark" ? "light" : "dark")
    }
  ];
  return (
    <header className="sticky top-0 z-30 px-4 pb-2 text-[13px]" style={{ backgroundColor: "var(--vp-bg)", borderBottom: "1px solid var(--rule)" }}>
      <div className="h-12 flex items-center gap-3">
        <a href="../" title="返回官网" aria-label="返回官网" className="kou-hit"><KouBrandMark size={20} /></a>
        <h1 className="text-base font-semibold">产线调度台</h1>
        <div className="ml-auto -mr-2.5 flex">
          <button type="button" className={ICON} aria-label="撤销" disabled={!props.canUndo} onClick={props.onUndo}><Undo2 size={18} /></button>
          <KouDropdown label="更多" trigger={<Ellipsis size={18} />} triggerClassName="kou-btn-ghost kou-touch w-10 h-10" width={200} items={items} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <time className="text-xl font-semibold kou-tabular">{clock(props.time)}</time>
        <button type="button" className={ICON} disabled={!props.canPlay} aria-label={props.playing ? "暂停" : "开始"} onClick={props.onPlay}>
          {props.playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <KouSegmented value={props.speed} onChange={props.onSpeed} options={SPEEDS} />
        <span className="ml-auto text-right whitespace-nowrap">
          <span className="block text-xs leading-4" style={{ color: "var(--ink-2)" }}>准时率</span>
          <span className="block text-base leading-5 font-semibold kou-tabular">
            {changed ? `${metrics.rate}→${nextMetrics.rate}%` : `${metrics.rate}%`}
          </span>
        </span>
      </div>
    </header>
  );
}

/** Fixed to the bottom, within reach of the thumb: a panel when there is one, then the actions. */
export function MobileDock({ panel, children }: { panel: ReactNode; children: ReactNode }) {
  return (
    <div
      className="kou-on-canvas fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[640px] text-[13px]"
      style={{
        backgroundColor: "var(--vp-raised)",
        color: "var(--ink-1)",
        borderTop: "1px solid var(--rule-strong)",
        borderRadius: panel ? "12px 12px 0 0" : undefined,
        boxShadow: panel ? "0 -12px 32px rgba(0, 0, 0, 0.16)" : undefined
      }}
    >
      {panel ? <section aria-label="详情" className="max-h-[44dvh] overflow-y-auto overscroll-contain px-4 pt-4 pb-3">{panel}</section> : null}
      <div className="px-4 py-2.5 flex items-center gap-2" style={panel ? { borderTop: "1px solid var(--rule)" } : undefined}>
        {children}
      </div>
    </div>
  );
}

export function DockActions({ waiting, canFail, listOpen, onList, onFail }: { waiting: number; canFail: boolean; listOpen: boolean; onList: () => void; onFail: () => void }) {
  return (
    <>
      <KouButton className="flex-1" icon={<ListPlus size={16} />} aria-expanded={listOpen} onClick={onList}>
        {`待排工单 ${waiting}`}
      </KouButton>
      <KouButton className="flex-1" icon={<TriangleAlert size={16} />} disabled={!canFail} onClick={onFail}>
        模拟故障
      </KouButton>
    </>
  );
}

export function WaitingList({ orders, editable, onAdd, onClose }: { orders: readonly Order[]; editable: boolean; onAdd: (order: Order) => void; onClose: () => void }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">待排工单</h2>
        <KouButton size="sm" variant="ghost" onClick={onClose}>关闭</KouButton>
      </div>
      <p className="pb-2" style={{ color: "var(--ink-2)" }}>{orders.length > 0 ? "点“排入”，自动放到最近的空档" : "全部排好了"}</p>
      {orders.map((order) => (
        <div key={order.id} className="py-2.5 flex items-center justify-between gap-3" style={{ borderTop: "1px solid var(--rule)" }}>
          <span>
            <span className="font-semibold kou-tabular">{order.id}</span> {order.name}
            <span className="block kou-tabular" style={{ color: "var(--ink-2)" }}>{order.qty} 件，{clock(order.due)} 前</span>
          </span>
          <KouButton size="sm" disabled={!editable} onClick={() => onAdd(order)}>排入</KouButton>
        </div>
      ))}
    </>
  );
}
