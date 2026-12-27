import { Fragment, useState, type ReactNode } from "react";

export interface KouMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Count shown at the right end */
  badge?: string | number;
  /** Turns the item into a link */
  href?: string;
  /** Items that share a group sit under one heading; keep them next to each other */
  group?: string;
  children?: readonly KouMenuItem[];
}

export interface KouMenuProps {
  /** Name for screen readers */
  label: string;
  items: readonly KouMenuItem[];
  activeId: string;
  onSelect: (id: string) => void;
  /** Icons only. Picking an item with children opens its first page. */
  collapsed?: boolean;
}

function Badge({ value }: { value: string | number }) {
  return (
    <span className="kou-tabular" style={{ color: "var(--sh-subtle)" }}>
      {value}
    </span>
  );
}

/** Side menu with headings and one level of items that open and close. */
export function KouMenu({ label, items, activeId, onSelect, collapsed = false }: KouMenuProps) {
  const activeParent = items.find((item) => item.children?.some((child) => child.id === activeId))?.id;
  const [toggled, setToggled] = useState<Readonly<Record<string, boolean>>>({});

  // Landing on a page reveals it, and its parent closes again once you leave
  const [seenActive, setSeenActive] = useState(activeId);
  if (seenActive !== activeId) {
    setSeenActive(activeId);
    if (activeParent) {
      setToggled((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => id !== activeParent)));
    }
  }

  return (
    <nav aria-label={label} className="kou-menu text-xs">
      {items.map((item, idx) => {
        const inside = item.id === activeParent;
        const open = !collapsed && Boolean(item.children) && (toggled[item.id] ?? inside);
        const current = item.id === activeId || (collapsed && inside);
        const startsGroup = item.group !== undefined && item.group !== items[idx - 1]?.group;
        const rowProps = {
          title: collapsed ? item.label : undefined,
          "aria-label": collapsed ? item.label : undefined,
          "aria-current": current ? ("page" as const) : undefined,
          className: `kou-nav-item ${inside ? "is-open" : ""} w-full px-2.5 flex items-center gap-2.5 text-left cursor-pointer ${
            collapsed ? "justify-center" : ""
          }`
        };
        const content = (
          <>
            {item.icon ? <span className="shrink-0">{item.icon}</span> : null}
            {collapsed ? null : (
              <>
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge !== undefined ? <Badge value={item.badge} /> : null}
                {item.children ? (
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                    className="shrink-0 opacity-60"
                    style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform 0.15s ease" }}
                  >
                    <path d="M4.5 2.5L8 6l-3.5 3.5" />
                  </svg>
                ) : null}
              </>
            )}
          </>
        );
        return (
          <Fragment key={item.id}>
            {startsGroup ? (
              collapsed ? (
                idx > 0 ? <div className="my-2.5 mx-2 h-px" style={{ backgroundColor: "var(--sh-line)" }} /> : null
              ) : (
                <div
                  className={`px-2.5 pb-1.5 ${idx > 0 ? "mt-3.5 pt-3.5" : ""}`}
                  style={{ color: "var(--sh-subtle)", borderTop: idx > 0 ? "1px solid var(--sh-line)" : undefined }}
                >
                  {item.group}
                </div>
              )
            ) : null}
            {item.href ? (
              <a {...rowProps} href={item.href}>
                {content}
              </a>
            ) : (
              <button
                {...rowProps}
                type="button"
                aria-expanded={item.children && !collapsed ? open : undefined}
                onClick={() => {
                  if (!item.children) onSelect(item.id);
                  else if (collapsed) onSelect(item.children[0].id);
                  else setToggled((prev) => ({ ...prev, [item.id]: !open }));
                }}
              >
                {content}
              </button>
            )}
            {open ? (
              <div className="kou-nav-sub">
                {item.children?.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    aria-current={child.id === activeId ? "page" : undefined}
                    onClick={() => onSelect(child.id)}
                    className="kou-nav-item w-full px-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <span className="truncate">{child.label}</span>
                    {child.badge !== undefined ? <Badge value={child.badge} /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </Fragment>
        );
      })}
    </nav>
  );
}
