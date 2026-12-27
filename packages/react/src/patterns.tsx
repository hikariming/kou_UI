import { useState, type ReactNode } from "react";
import { KouButton, KouChip, KouProgressRing } from "./primitives.js";

export interface KouCodeLine {
  lineNumber: number;
  content: string;
  highlighted?: boolean;
}

export interface KouForensicsItem {
  id: string;
  score: number;
  title: string;
  scaleMeta: string;
  owner: string;
  date: string;
  inspectorTitle: string;
  fileLocation: string;
  advice: string;
  lines: readonly KouCodeLine[];
}

export interface KouForensicsSplitProps {
  queueTitle?: string;
  columnHint?: string;
  items: readonly KouForensicsItem[];
  copyActionLabel?: string;
  onCopyPrompt?: (item: KouForensicsItem) => void;
}

export function KouForensicsSplit({
  queueTitle = "优先治理任务队列",
  columnHint = "得分 · 规模 · 归属",
  items,
  copyActionLabel = "复制修复指令",
  onCopyPrompt
}: KouForensicsSplitProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeItem = items[selectedIdx] ?? items[0];

  const handleCopy = () => {
    if (!activeItem) return;
    if (onCopyPrompt) {
      onCopyPrompt(activeItem);
    } else {
      navigator.clipboard?.writeText(
        `请修复 ${activeItem.fileLocation}：${activeItem.advice}`
      );
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <section className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      <div className="xl:col-span-7 min-w-0">
        <div
          className="flex items-center justify-between pb-2.5 text-xs"
          style={{ borderBottom: "1px solid var(--rule-strong)" }}
        >
          <span className="font-semibold">{queueTitle}</span>
          <span className="font-mono" style={{ color: "var(--ink-3)" }}>
            {columnHint}
          </span>
        </div>

        <div>
          {items.map((item, idx) => {
            const active = idx === selectedIdx;
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedIdx(idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedIdx(idx);
                  }
                }}
                className={`kou-row ${
                  active ? "is-selected" : ""
                } py-3 px-2.5 -mx-2.5 flex flex-wrap items-center justify-between gap-3 cursor-pointer outline-none`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <KouProgressRing value={item.score} size={15} />
                  <span
                    className="font-mono text-xs shrink-0"
                    style={{ color: "var(--ink-3)" }}
                  >
                    {item.id}
                  </span>
                  <span
                    className={`text-xs ${
                      active ? "font-semibold" : "font-medium"
                    } truncate`}
                  >
                    {item.title}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 text-xs font-mono">
                  <KouChip mono alertDot={item.score < 35}>
                    {item.score}分
                  </KouChip>
                  <span className="kou-tabular" style={{ color: "var(--ink-3)" }}>
                    {item.scaleMeta}
                  </span>
                  <span style={{ color: "var(--ink-2)" }}>{item.owner}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {activeItem ? (
        <div className="xl:col-span-5 kou-well p-5 space-y-3.5 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono" style={{ color: "var(--ink-3)" }}>
                {activeItem.id}
              </span>
              <span className="font-semibold truncate">
                {activeItem.inspectorTitle}
              </span>
            </div>
            <span className="font-mono shrink-0" style={{ color: "var(--ink-2)" }}>
              {activeItem.owner} · {activeItem.date.slice(5)}
            </span>
          </div>

          <div
            className="font-mono text-xs truncate"
            style={{ color: "var(--ink-2)" }}
          >
            {activeItem.fileLocation}
          </div>

          <div className="kou-code p-3.5 font-mono text-xs leading-6 overflow-x-auto">
            {activeItem.lines.map((line) =>
              line.highlighted ? (
                <div
                  key={line.lineNumber}
                  style={{
                    backgroundColor: "var(--code-hl)",
                    margin: "0 -14px",
                    padding: "0 14px",
                    borderLeft: "2px solid var(--mark-alert)"
                  }}
                >
                  <span className="opacity-60 mr-3 select-none">
                    {line.lineNumber}
                  </span>
                  <span>{line.content}</span>
                </div>
              ) : (
                <div key={line.lineNumber}>
                  <span className="opacity-40 mr-3 select-none">
                    {line.lineNumber}
                  </span>
                  <span>{line.content}</span>
                </div>
              )
            )}
          </div>

          <div className="flex items-center justify-between gap-3 text-xs pt-1">
            <span style={{ color: "var(--ink-2)" }}>{activeItem.advice}</span>
            <KouButton
              variant="link"
              className="shrink-0"
              onClick={handleCopy}
            >
              {copied ? "已复制 ✓" : copyActionLabel}
            </KouButton>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export interface KouTableColumn<Row> {
  key: string;
  header: string;
  align?: "left" | "right";
  mono?: boolean;
  render: (row: Row) => ReactNode;
}

export interface KouDataTableProps<Row> {
  columns: readonly KouTableColumn<Row>[];
  rows: readonly Row[];
  getRowKey: (row: Row) => string;
  selectedKey?: string;
  onSelectRow?: (row: Row) => void;
}

/**
 * Hairline borderless data ledger — zero heavy vertical cell cages,
 * automatic tabular-nums alignment on right/mono columns.
 */
export function KouDataTable<Row>({
  columns,
  rows,
  getRowKey,
  selectedKey,
  onSelectRow
}: KouDataTableProps<Row>) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full text-xs border-collapse">
        <thead>
          <tr style={{ borderBottom: "1px solid var(--rule-strong)" }}>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`py-2.5 px-3 font-semibold ${
                  col.align === "right" ? "text-right" : "text-left"
                }`}
                style={{ color: "var(--ink-2)" }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const key = getRowKey(row);
            const selected = selectedKey === key;
            return (
              <tr
                key={key}
                onClick={onSelectRow ? () => onSelectRow(row) : undefined}
                className={`kou-row ${selected ? "is-selected" : ""} ${
                  onSelectRow ? "cursor-pointer" : ""
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-2.5 px-3 ${
                      col.align === "right" ? "text-right" : "text-left"
                    } ${col.mono || col.align === "right" ? "font-mono kou-tabular" : ""}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
