import { useState } from "react";
import { KouCheckbox } from "./forms.js";
import { useKouLocale } from "./locale-context.js";

export interface KouTransferItem {
  id: string;
  label: string;
  /** Short grey text on the right */
  hint?: string;
  disabled?: boolean;
}

export interface KouTransferProps {
  items: readonly KouTransferItem[];
  /** Ids on the right side */
  value: readonly string[];
  onChange: (next: string[]) => void;
  /** Headings of the left and right side */
  titles?: readonly [string, string];
  /** Show a search field on both sides */
  searchable?: boolean;
}

interface SideProps {
  title: string;
  items: readonly KouTransferItem[];
  marked: ReadonlySet<string>;
  onMark: (ids: readonly string[], on: boolean) => void;
  searchable: boolean;
}

function Side({ title, items, marked, onMark, searchable }: SideProps) {
  const { t } = useKouLocale();
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  const found = items.filter((item) => `${item.label} ${item.hint ?? ""}`.toLowerCase().includes(text));
  const free = found.filter((item) => !item.disabled).map((item) => item.id);
  const count = free.filter((id) => marked.has(id)).length;
  const total = items.filter((item) => marked.has(item.id)).length;
  return (
    <section aria-label={title} className="kou-transfer-side">
      <header>
        <KouCheckbox
          aria-label={t("selectAll")}
          disabled={free.length === 0}
          checked={free.length > 0 && count === free.length}
          indeterminate={count > 0 && count < free.length}
          onChange={(on) => onMark(free, on)}
        />
        <span className="flex-1 min-w-0 truncate font-medium">{title}</span>
        <span className="kou-tabular" style={{ color: "var(--ink-3)" }}>{total > 0 ? `${total} / ${items.length}` : items.length}</span>
      </header>
      {searchable ? <input aria-label={t("search")} placeholder={t("search")} autoComplete="off" value={query} onChange={(e) => setQuery(e.target.value)} className="kou-search" /> : null}
      <ul>
        {found.map((item) => (
          <li key={item.id}>
            <KouCheckbox
              className="kou-transfer-item"
              disabled={item.disabled}
              checked={marked.has(item.id)}
              onChange={(on) => onMark([item.id], on)}
              label={
                <>
                  <span className="flex-1 min-w-0 truncate">{item.label}</span>
                  {item.hint ? <span className="text-xs kou-tabular" style={{ color: "var(--ink-3)" }}>{item.hint}</span> : null}
                </>
              }
            />
          </li>
        ))}
        {found.length === 0 ? <li className="kou-no-match">{t(text ? "noMatch" : "noData")}</li> : null}
      </ul>
    </section>
  );
}

/** Moves items between two lists. */
export function KouTransfer({ items, value, onChange, titles, searchable = false }: KouTransferProps) {
  const { t } = useKouLocale();
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set());
  const chosen = new Set(value);
  const left = items.filter((item) => !chosen.has(item.id));
  const right = items.filter((item) => chosen.has(item.id));
  const adding = left.filter((item) => marked.has(item.id)).map((item) => item.id);
  const removing = new Set(right.filter((item) => marked.has(item.id)).map((item) => item.id));

  const mark = (ids: readonly string[], on: boolean) => {
    const next = new Set(marked);
    for (const id of ids) on ? next.add(id) : next.delete(id);
    setMarked(next);
  };
  const move = (next: string[], moved: Iterable<string>) => {
    mark([...moved], false);
    onChange(next);
  };
  const arrow = (label: string, disabled: boolean, path: string, onClick: () => void) => (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="kou-btn-secondary kou-touch kou-transfer-move">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d={path} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );

  return (
    <div className="kou-transfer">
      <Side title={titles?.[0] ?? t("available")} items={left} marked={marked} onMark={mark} searchable={searchable} />
      <div className="kou-transfer-moves">
        {arrow(t("addSelected"), adding.length === 0, "M5.5 3.5L9 7l-3.5 3.5", () => move([...value, ...adding], adding))}
        {arrow(t("removeSelected"), removing.size === 0, "M8.5 3.5L5 7l3.5 3.5", () => move(value.filter((id) => !removing.has(id)), removing))}
      </div>
      <Side title={titles?.[1] ?? t("chosen")} items={right} marked={marked} onMark={mark} searchable={searchable} />
    </div>
  );
}
