import type { ReactNode } from "react";
import { KouButton } from "./primitives.js";
import { useKouLocale } from "./locale-context.js";

export interface KouEmptyProps {
  title?: string;
  /** What to do next */
  text?: ReactNode;
  /** Usually one button */
  children?: ReactNode;
}

export function KouEmpty({ title, text, children }: KouEmptyProps) {
  const { t } = useKouLocale();
  return (
    <div className="kou-empty">
      <svg width="56" height="44" viewBox="0 0 56 44" fill="none" aria-hidden="true">
        <path d="M4 38h48M10 38V8.5A2.5 2.5 0 0 1 12.5 6h31A2.5 2.5 0 0 1 46 8.5V38" stroke="var(--rule-strong)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M17 15h22M17 22h22M17 29h10" stroke="var(--rule-strong)" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="34" y="27" width="6" height="6" rx="1.25" fill="var(--accent)" />
      </svg>
      <div className="font-medium">{title ?? t("noData")}</div>
      {text ? <div style={{ color: "var(--ink-2)" }}>{text}</div> : null}
      {children ? <div className="pt-2">{children}</div> : null}
    </div>
  );
}

export interface KouSkeletonProps {
  /** Number of lines */
  rows?: number;
  /** Adds a square at the left, for lists with pictures or icons */
  leading?: boolean;
}

/** Grey lines in place of content that is still loading */
export function KouSkeleton({ rows = 3, leading = false }: KouSkeletonProps) {
  return (
    <div aria-hidden="true" className="flex gap-3">
      {leading ? <span className="kou-skeleton shrink-0" style={{ width: 32, height: 32 }} /> : null}
      <div className="flex-1 space-y-3 py-1">
        {Array.from({ length: rows }, (_, idx) => (
          <span key={idx} className="kou-skeleton" style={{ width: idx === 0 ? "38%" : idx === rows - 1 ? "62%" : "92%" }} />
        ))}
      </div>
    </div>
  );
}

export interface KouListItem {
  id: string;
  title: ReactNode;
  text?: ReactNode;
  /** Icon or picture at the left */
  leading?: ReactNode;
  /** Time, amount or count at the right, in monospaced digits */
  meta?: ReactNode;
}

export interface KouListProps<Item extends KouListItem> {
  /** Name for screen readers */
  label: string;
  items: readonly Item[];
  /** Makes the rows clickable */
  onSelect?: (item: Item) => void;
  selectedId?: string;
  /** Buttons at the end of a row */
  actions?: (item: Item) => ReactNode;
  loading?: boolean;
  /** Shown instead of the default when there are no items */
  empty?: ReactNode;
  /** Shows a button for the next items */
  onMore?: () => void;
}

/** Rows divided by thin lines, for records that are read one by one */
export function KouList<Item extends KouListItem>({ label, items, onSelect, selectedId, actions, loading = false, empty, onMore }: KouListProps<Item>) {
  const { t } = useKouLocale();
  if (loading && items.length === 0) {
    return (
      <div aria-busy="true" aria-label={label} role="group" className="kou-list">
        {[0, 1, 2].map((idx) => <div key={idx} className="kou-list-row"><div className="flex-1 py-1.5"><KouSkeleton rows={2} /></div></div>)}
      </div>
    );
  }
  if (items.length === 0) return <>{empty ?? <KouEmpty />}</>;
  return (
    <div>
      <ul aria-label={label} aria-busy={loading || undefined} className="kou-list">
        {items.map((item) => {
          const body = (
            <>
              {item.leading ? <span className="kou-list-leading">{item.leading}</span> : null}
              <span className="flex-1 min-w-0">
                <span className="block font-medium">{item.title}</span>
                {item.text ? <span className="block" style={{ color: "var(--ink-2)" }}>{item.text}</span> : null}
              </span>
              {item.meta !== undefined ? <span className="kou-list-meta kou-tabular">{item.meta}</span> : null}
            </>
          );
          const own = actions?.(item);
          return (
            <li key={item.id} className="kou-list-row" data-selected={item.id === selectedId || undefined} data-clickable={onSelect ? true : undefined}>
              {onSelect ? (
                <button type="button" aria-current={item.id === selectedId || undefined} onClick={() => onSelect(item)} className="kou-list-body">{body}</button>
              ) : <div className="kou-list-body">{body}</div>}
              {own ? <span className="kou-list-actions">{own}</span> : null}
            </li>
          );
        })}
      </ul>
      {onMore ? <div className="pt-3 text-center"><KouButton variant="ghost" size="sm" loading={loading} onClick={onMore}>{t("loadMore")}</KouButton></div> : null}
    </div>
  );
}
