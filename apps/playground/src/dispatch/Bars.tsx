import { useState } from "react";
import { ChevronUp, Moon, Pause, Play, Redo2, RotateCcw, Search, Sun, Undo2 } from "lucide-react";
import { KouAccentPicker, KouButton, KouSegmented, useKouTheme } from "@kou-ui/react";
import { LanguagePicker } from "../components/LanguagePicker.js";
import { describeConflict, type Draft } from "./draft.ts";
import { clock, type Metrics } from "./engine.ts";
import type { LogEvent } from "./state.ts";

const ICON = "kou-btn-ghost w-8 h-8 inline-flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed";

export type Speed = "1" | "4" | "16";

export const SPEEDS: readonly { value: Speed; label: string }[] = [
  { value: "1", label: "1x" },
  { value: "4", label: "4x" },
  { value: "16", label: "16x" }
];

export interface TopBarProps {
  now: number;
  time: number;
  replaying: boolean;
  playing: boolean;
  canPlay: boolean;
  speed: Speed;
  metrics: Metrics;
  nextMetrics: Metrics | null;
  output: number;
  running: string;
  canUndo: boolean;
  canRedo: boolean;
  onPlay: () => void;
  onSpeed: (speed: Speed) => void;
  onReplay: (time: number | null) => void;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onSearch: () => void;
}

export function ReplaySlider({ now, time, onReplay, className }: Pick<TopBarProps, "now" | "time" | "onReplay"> & { className: string }) {
  return (
    <label className="flex items-center gap-2 text-[13px]" style={{ color: "var(--ink-2)" }}>
      回放
      <input
        type="range"
        aria-label="回放时间"
        aria-valuetext={clock(time)}
        min={0}
        max={Math.floor(now)}
        value={Math.floor(time)}
        onChange={(e) => onReplay(Number(e.target.value) >= Math.floor(now) ? null : Number(e.target.value))}
        className={`kou-range cursor-pointer ${className}`}
        style={{ accentColor: "var(--accent)" }}
      />
    </label>
  );
}

export function TopBar(props: TopBarProps) {
  const { mode, setMode } = useKouTheme();
  const { metrics, nextMetrics } = props;
  const facts = [
    ["准时率", nextMetrics && nextMetrics.rate !== metrics.rate ? `${metrics.rate}% → ${nextMetrics.rate}%` : `${metrics.rate}%`],
    ["今日产量", String(props.output)],
    ["运行设备", props.running]
  ];
  return (
    <header className="shrink-0 px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[13px]" style={{ borderBottom: "1px solid var(--rule)" }}>
      <h1 className="text-base font-semibold">产线调度台</h1>
      <div className="flex items-center gap-2">
        <time className="w-14 text-lg font-semibold kou-tabular">{clock(props.time)}</time>
        <button type="button" className={ICON} disabled={!props.canPlay} aria-label={props.playing ? "暂停" : "开始"} title={props.playing ? "暂停（空格）" : "开始（空格）"} onClick={props.onPlay}>
          {props.playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <KouSegmented
          value={props.speed}
          onChange={props.onSpeed}
          options={SPEEDS}
        />
      </div>
      <ReplaySlider now={props.now} time={props.time} onReplay={props.onReplay} className="w-28" />
      {props.replaying ? <KouButton size="sm" onClick={() => props.onReplay(null)}>回到现在</KouButton> : null}
      <dl className="flex gap-6 ml-auto">
        {facts.map(([label, value]) => (
          <div key={label} className="flex items-baseline gap-2">
            <dt style={{ color: "var(--ink-2)" }}>{label}</dt>
            <dd className="text-base font-semibold kou-tabular whitespace-nowrap">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex">
        <button type="button" className={ICON} aria-label="撤销" title="撤销 ⌘Z" disabled={!props.canUndo} onClick={props.onUndo}><Undo2 size={16} /></button>
        <button type="button" className={ICON} aria-label="重做" title="重做 ⇧⌘Z" disabled={!props.canRedo} onClick={props.onRedo}><Redo2 size={16} /></button>
        <button type="button" className={ICON} aria-label="重新开始" title="重新开始" onClick={props.onReset}><RotateCcw size={15} /></button>
        <button type="button" className={ICON} aria-label="搜索" title="搜索 ⌘K" onClick={props.onSearch}><Search size={16} /></button>
        <LanguagePicker className="kou-btn-ghost w-8 h-8" />
        <KouAccentPicker sidebar className="kou-btn-ghost w-8 h-8" />
        <button type="button" className={ICON} aria-label={mode === "dark" ? "切换到亮色" : "切换到暗色"} onClick={() => setMode(mode === "dark" ? "light" : "dark")}>
          {mode === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}

/** Shows what a change would do and waits for a decision. */
export function DraftBar({
  draft,
  before,
  after,
  dragging,
  onSlot,
  onShift,
  onConfirm,
  onCancel
}: {
  draft: Draft;
  before: Metrics;
  after: Metrics;
  dragging: boolean;
  onSlot: () => void;
  onShift: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const blocked = draft.conflicts.length > 0;
  const added = after.late.filter((id) => !before.late.includes(id));
  return (
    <div role="status" className="flex-1 min-w-0 flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
      <span className="mr-auto" style={blocked ? { color: "var(--mark-alert)" } : undefined}>
        <strong className="font-semibold">{draft.title}</strong>{" "}
        {blocked
          ? [...new Set(draft.conflicts.map((c) => describeConflict(c, draft.ops)))].slice(0, 2).join("，")
          : `准时率 ${before.rate}% → ${after.rate}%，${added.length > 0 ? `新增延误 ${added.slice(0, 3).join("、")}${added.length > 3 ? ` 等 ${added.length} 张` : ""}` : "没有新增延误"}`}
      </span>
      {dragging ? null : (
        <span className="flex gap-2">
          <KouButton size="sm" variant="ghost" onClick={onCancel}>取消</KouButton>
          {blocked && draft.slot !== null ? <KouButton size="sm" onClick={onSlot}>{`改到空档 ${clock(draft.slot)}`}</KouButton> : null}
          {blocked && draft.shifted ? <KouButton size="sm" onClick={onShift}>其他工单顺延</KouButton> : null}
          {blocked ? null : <KouButton size="sm" variant="primary" onClick={onConfirm}>确认</KouButton>}
        </span>
      )}
    </div>
  );
}

export function EventBar({ events, onOpen }: { events: readonly LogEvent[]; onOpen: (event: LogEvent) => void }) {
  const [open, setOpen] = useState(false);
  const recent = events.slice(-12).reverse();
  const line = (event: LogEvent) => (
    <>
      <time className="kou-tabular" style={{ color: "var(--ink-3)" }}>{clock(event.at)}</time>
      {event.alert ? <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--mark-alert)" }} /> : null}
      <span className="truncate">{event.text}</span>
    </>
  );
  return (
    <footer className="relative shrink-0 text-[13px]" style={{ borderTop: "1px solid var(--rule)" }}>
      {open ? (
        <div className="kou-popover absolute z-30 bottom-full left-4 mb-2 p-1 w-[360px] max-w-[calc(100vw-32px)] max-h-80 overflow-y-auto">
          {recent.map((event) => (
            <button
              key={event.id}
              type="button"
              title="回到这个时间"
              onClick={() => {
                setOpen(false);
                onOpen(event);
              }}
              className="kou-btn-ghost w-full px-3 py-2 flex items-center gap-3 text-left cursor-pointer"
            >
              {line(event)}
            </button>
          ))}
        </div>
      ) : null}
      <button type="button" aria-expanded={open} aria-label="事件记录" onClick={() => setOpen(!open)} className="w-full h-10 px-4 sm:px-6 flex items-center gap-3 text-left cursor-pointer hover:bg-[var(--vp-hover)]">
        <span className="font-semibold">事件</span>
        {recent[0] ? line(recent[0]) : null}
        <ChevronUp size={14} className="ml-auto" style={{ transform: open ? "rotate(180deg)" : undefined }} />
      </button>
    </footer>
  );
}
