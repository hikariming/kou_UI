import { useEffect, useMemo, useState, type ReactNode } from "react";
import { KouKbd } from "./primitives.js";
import { useKouLocale } from "./locale-context.js";

export interface KouCommandItem {
  id: string;
  group: string;
  label: string;
  shortcut?: string;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface KouCommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: readonly KouCommandItem[];
  placeholder?: string;
}

export function KouCommandDialog({
  open,
  onOpenChange,
  items,
  placeholder
}: KouCommandDialogProps) {
  const { t } = useKouLocale();
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [open, onOpenChange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4"
      style={{ backgroundColor: "rgba(9, 10, 14, 0.55)" }}
      onClick={() => onOpenChange(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden"
        style={{
          backgroundColor: "var(--vp-bg)",
          color: "var(--ink-1)",
          borderRadius: "var(--panel-radius)",
          border: "1px solid var(--rule-strong)",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.35)"
        }}
      >
        <div
          className="px-4 py-3 flex items-center gap-2.5"
          style={{ borderBottom: "1px solid var(--rule)" }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            style={{ color: "var(--ink-3)" }}
          >
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M10.5 10.5L13.5 13.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Enter also confirms Chinese input; that one is not a choice
              if (e.nativeEvent.isComposing) return;
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIdx((i) =>
                  filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
                );
              } else if (e.key === "Enter" && filtered[activeIdx]) {
                e.preventDefault();
                filtered[activeIdx].onSelect();
                onOpenChange(false);
              }
            }}
            placeholder={placeholder ?? t("commandPlaceholder")}
            className="flex-1 bg-transparent outline-none text-xs"
            style={{ color: "var(--ink-1)" }}
          />
          <KouKbd>ESC</KouKbd>
        </div>

        <div className="max-h-[320px] overflow-y-auto p-2 space-y-0.5 text-xs">
          {filtered.length === 0 ? (
            <div className="py-8 text-center" style={{ color: "var(--ink-3)" }}>
              {t("noCommands")}
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    item.onSelect();
                    onOpenChange(false);
                  }}
                  className="kou-touch w-full px-3 py-2 flex items-center justify-between gap-3 cursor-pointer text-left"
                  style={{
                    borderRadius: "var(--ctrl-radius)",
                    backgroundColor: active ? "var(--vp-well)" : "transparent",
                    color: "var(--ink-1)"
                  }}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {item.icon ? (
                      <span style={{ color: "var(--ink-2)" }}>{item.icon}</span>
                    ) : null}
                    <span className="font-mono" style={{ color: "var(--ink-3)" }}>
                      {item.group} /
                    </span>
                    <span className={active ? "font-semibold truncate" : "truncate"}>
                      {item.label}
                    </span>
                  </span>
                  {item.shortcut ? <KouKbd>{item.shortcut}</KouKbd> : null}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
