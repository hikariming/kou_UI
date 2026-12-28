import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { KouCheckbox } from "./forms.js";
import { KouPagination } from "./navigation.js";
import { useKouLocale } from "./locale-context.js";

export interface KouTableColumn<Row> {
  key: string;
  header: string;
  align?: "left" | "right";
  mono?: boolean;
  /** Return the raw value to make this column sortable */
  sortValue?: (row: Row) => string | number;
  render: (row: Row) => ReactNode;
}

export interface KouDataTableProps<Row> {
  columns: readonly KouTableColumn<Row>[];
  rows: readonly Row[];
  getRowKey: (row: Row) => string;
  selectedKey?: string;
  onSelectRow?: (row: Row) => void;
  /** Pass both to show a checkbox column */
  checkedKeys?: readonly string[];
  onCheckedChange?: (keys: readonly string[]) => void;
  /** Splits rows into pages */
  pageSize?: number;
  emptyText?: string;
  /** Replaces the rows with grey placeholders */
  loading?: boolean;
  /** Scrolls the rows inside the table and keeps the header in view */
  maxHeight?: number;
}

interface SortState {
  key: string;
  desc: boolean;
}

/** Slides rows to their new places after sorting, so the eye can follow them. */
function useRowMotion(order: string, sortId: string) {
  const ref = useRef<HTMLTableSectionElement>(null);
  const last = useRef<{ sortId: string; tops: Map<string, number> }>({ sortId, tops: new Map() });
  useLayoutEffect(() => {
    const tops = new Map<string, number>();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const row of ref.current?.rows ?? []) {
      const key = row.dataset.key;
      if (key === undefined) continue;
      tops.set(key, row.offsetTop);
      const before = last.current.tops.get(key);
      if (still || last.current.sortId === sortId || before === undefined || before === row.offsetTop) continue;
      row.animate([{ transform: `translateY(${before - row.offsetTop}px)` }, { transform: "none" }], {
        duration: 220,
        easing: "cubic-bezier(0.2, 0, 0, 1)"
      });
    }
    last.current = { sortId, tops };
  }, [order, sortId]);
  return ref;
}

function SortIcon({ direction }: { direction: "up" | "down" | null }) {
  return (
    <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true" className="kou-sort shrink-0" data-direction={direction ?? undefined}>
      <path d="M4 1.2L6.8 4.8H1.2z" />
      <path d="M4 10.8L1.2 7.2h5.6z" />
    </svg>
  );
}

/** Marks a table that is wider than its box, so CSS can fade the edge and hold the first column. */
function useScrollEdges() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = ref.current;
    const table = box?.querySelector("table");
    if (!box || !table) return;
    const update = () => {
      const hidden = box.scrollWidth - box.clientWidth;
      const first = box.querySelector<HTMLElement>("th.kou-pin");
      box.toggleAttribute("data-more", hidden - box.scrollLeft > 1);
      box.toggleAttribute("data-scrolled", box.scrollLeft > 0);
      box.toggleAttribute("data-pin", hidden > 1 && first !== null && first.offsetWidth < box.clientWidth / 2);
    };
    const observer = new ResizeObserver(update);
    observer.observe(box);
    observer.observe(table);
    box.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      box.removeEventListener("scroll", update);
    };
  }, []);
  return ref;
}

/** Table with horizontal rules only. Numbers in right-aligned columns line up. */
export function KouDataTable<Row>({
  columns,
  rows,
  getRowKey,
  selectedKey,
  onSelectRow,
  checkedKeys,
  onCheckedChange,
  pageSize,
  emptyText,
  loading = false,
  maxHeight
}: KouDataTableProps<Row>) {
  const { t, locale } = useKouLocale();
  const [sort, setSort] = useState<SortState | null>(null);
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    const sortValue = columns.find((col) => col.key === sort?.key)?.sortValue;
    if (!sort || !sortValue) return rows;
    const direction = sort.desc ? -1 : 1;
    return [...rows].sort((a, b) => {
      const x = sortValue(a);
      const y = sortValue(b);
      const order =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), locale.code);
      return order * direction;
    });
  }, [rows, columns, sort, locale]);

  // Filtering can leave fewer pages than before
  const pageCount = pageSize ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1;
  const currentPage = Math.min(page, pageCount);
  const visible = pageSize
    ? sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : sorted;

  const checked = new Set(checkedKeys);
  const visibleKeys = visible.map(getRowKey);
  const checkedCount = visibleKeys.filter((key) => checked.has(key)).length;
  const checkable = checkedKeys !== undefined && onCheckedChange !== undefined;

  const setChecked = (keys: readonly string[], on: boolean) => {
    const next = new Set(checkedKeys);
    for (const key of keys) {
      if (on) next.add(key);
      else next.delete(key);
    }
    onCheckedChange?.([...next]);
  };

  const bodyRef = useRowMotion(visibleKeys.join("|"), sort ? `${sort.key}${sort.desc}` : "");
  const boxRef = useScrollEdges();
  const columnCount = columns.length + (checkable ? 1 : 0);

  return (
    <div className="space-y-3">
      <div ref={boxRef} className="kou-table-scroll w-full overflow-auto" style={{ maxHeight }} aria-busy={loading || undefined}>
        <table className="kou-table w-full text-[13px]">
          <thead>
            <tr>
              {checkable ? (
                <th className="w-10 pl-4">
                  <KouCheckbox
                    aria-label={t("selectPage")}
                    checked={visible.length > 0 && checkedCount === visible.length}
                    indeterminate={checkedCount > 0 && checkedCount < visible.length}
                    onChange={(on) => setChecked(visibleKeys, on)}
                  />
                </th>
              ) : null}
              {columns.map((col, idx) => {
                const sorting = sort?.key === col.key ? sort : null;
                const right = col.align === "right";
                return (
                  <th
                    key={col.key}
                    aria-sort={sorting ? (sorting.desc ? "descending" : "ascending") : undefined}
                    className={`${right ? "text-right" : "text-left"} ${idx === 0 ? "kou-pin" : ""}`.trim()}
                  >
                    {col.sortValue ? (
                      <button
                        type="button"
                        className={`kou-th-button ${right ? "flex-row-reverse" : ""}`.trim()}
                        onClick={() => setSort({ key: col.key, desc: sorting ? !sorting.desc : false })}
                      >
                        {col.header}
                        <SortIcon direction={sorting ? (sorting.desc ? "down" : "up") : null} />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody ref={bodyRef}>
            {loading
              ? Array.from({ length: Math.min(pageSize ?? 5, 8) }, (_, row) => (
                  <tr key={row}>
                    {Array.from({ length: columnCount }, (_, col) => (
                      <td key={col}>
                        <span className="kou-skeleton" style={{ width: `${48 + ((row * 3 + col * 5) % 4) * 12}%` }} />
                      </td>
                    ))}
                  </tr>
                ))
              : visible.map((row) => {
                  const key = getRowKey(row);
                  const isChecked = checked.has(key);
                  return (
                    <tr
                      key={key}
                      data-key={key}
                      onClick={onSelectRow ? () => onSelectRow(row) : undefined}
                      onKeyDown={
                        onSelectRow
                          ? (e) => {
                              if (e.key === "Enter" && e.target === e.currentTarget) onSelectRow(row);
                            }
                          : undefined
                      }
                      tabIndex={onSelectRow ? 0 : undefined}
                      className={`${selectedKey === key ? "is-selected" : ""} ${isChecked ? "is-checked" : ""} ${
                        onSelectRow ? "cursor-pointer" : ""
                      }`.trim()}
                    >
                      {checkable ? (
                        <td className="w-10 pl-4" onClick={(e) => e.stopPropagation()}>
                          <KouCheckbox
                            aria-label={t("selectRow", { key })}
                            checked={isChecked}
                            onChange={(on) => setChecked([key], on)}
                          />
                        </td>
                      ) : null}
                      {columns.map((col, idx) => (
                        <td
                          key={col.key}
                          className={`${col.align === "right" ? "text-right" : "text-left"} ${
                            col.mono || col.align === "right" ? "kou-tabular" : ""
                          } ${idx === 0 ? "kou-pin" : ""}`.trim()}
                        >
                          {col.render(row)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
          </tbody>
        </table>
        {!loading && rows.length === 0 ? (
          <div className="py-14 flex flex-col items-center gap-3 text-[13px]" style={{ color: "var(--ink-2)" }}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" stroke="var(--rule-strong)" strokeWidth="1.5">
              <rect x="6.75" y="6.75" width="26.5" height="26.5" rx="4" />
              <path d="M12.5 15h15M12.5 20h15M12.5 25h8" strokeLinecap="round" />
            </svg>
            {emptyText ?? t("noData")}
          </div>
        ) : null}
      </div>
      {pageSize && rows.length > pageSize ? (
        <KouPagination page={currentPage} pageSize={pageSize} total={rows.length} onChange={setPage} />
      ) : null}
    </div>
  );
}
