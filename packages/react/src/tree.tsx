import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { branchIds, checkState, filterTree, isBranch, toggleChecked, treePath, treeRows, type KouTreeNode, type KouTreeRow } from "@kou-ui/tokens";
import { PickerShell } from "./date-picker.js";
import { KouButton } from "./primitives.js";
import { useKouLocale } from "./locale-context.js";

export interface KouTreeProps {
  /** Name for screen readers */
  label: string;
  nodes: readonly KouTreeNode[];
  /** Open at first. The way to the selected node is always open. */
  defaultExpanded?: readonly string[] | "all";
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Checked last-level nodes. Setting it shows the checkboxes. */
  checked?: readonly string[];
  onCheck?: (next: string[]) => void;
  /** Only last-level nodes can be selected; the others open and close */
  leafOnly?: boolean;
}

/** Nested data such as sites, lines and machines. Works with arrow keys, Home, End, Enter and Space. */
export function KouTree({ label, nodes, defaultExpanded = [], selectedId, onSelect, checked, onCheck, leafOnly = false }: KouTreeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () => new Set([
      ...(defaultExpanded === "all" ? branchIds(nodes) : defaultExpanded),
      ...(selectedId ? treePath(nodes, selectedId).slice(0, -1).map((node) => node.id) : [])
    ])
  );
  const [focused, setFocused] = useState(selectedId);
  const rows = treeRows(nodes, open);
  const tabStop = rows.find((row) => row.node.id === focused)?.node.id ?? rows[0]?.node.id;
  const checkedSet = new Set(checked);

  const toggle = (id: string) => {
    const next = new Set(open);
    if (!next.delete(id)) next.add(id);
    setOpen(next);
  };
  const check = ({ node, disabled }: KouTreeRow) => {
    if (checked && !disabled) onCheck?.(toggleChecked(node, checked));
  };
  const activate = (row: KouTreeRow) => {
    const { node, disabled } = row;
    if (onSelect && !(leafOnly && isBranch(node))) {
      if (!disabled) onSelect(node.id);
    } else if (isBranch(node)) toggle(node.id);
    else check(row);
  };
  const focus = (id: string | undefined) => {
    if (id !== undefined) ref.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent, row: KouTreeRow, idx: number) => {
    const { node, parentId } = row;
    const isOpen = open.has(node.id);
    if (e.key === "ArrowDown") focus(rows[idx + 1]?.node.id);
    else if (e.key === "ArrowUp") focus(rows[idx - 1]?.node.id);
    else if (e.key === "Home") focus(rows[0].node.id);
    else if (e.key === "End") focus(rows[rows.length - 1].node.id);
    else if (e.key === "ArrowRight") {
      if (isBranch(node)) isOpen ? focus(rows[idx + 1]?.node.id) : toggle(node.id);
    } else if (e.key === "ArrowLeft") isBranch(node) && isOpen ? toggle(node.id) : focus(parentId);
    else if (e.key === "Enter") activate(row);
    else if (e.key === " ") checked ? check(row) : activate(row);
    else return;
    e.preventDefault();
  };

  return (
    <div ref={ref} role="tree" aria-label={label} aria-multiselectable={checked ? true : undefined} className="kou-tree">
      {rows.map((row, idx) => {
        const { node, level, disabled, position, siblings } = row;
        const state = checked ? checkState(node, checkedSet) : "none";
        return (
          <div
            key={node.id}
            role="treeitem"
            data-id={node.id}
            aria-level={level}
            aria-posinset={position}
            aria-setsize={siblings}
            aria-expanded={isBranch(node) ? open.has(node.id) : undefined}
            aria-selected={onSelect ? node.id === selectedId : undefined}
            aria-checked={checked ? (state === "some" ? "mixed" : state === "all") : undefined}
            aria-disabled={disabled || undefined}
            tabIndex={node.id === tabStop ? 0 : -1}
            onFocus={() => setFocused(node.id)}
            onKeyDown={(e) => onKeyDown(e, row, idx)}
            onClick={() => activate(row)}
            className="kou-tree-row"
          >
            {Array.from({ length: level - 1 }, (_, i) => <span key={i} aria-hidden="true" className="kou-tree-line" />)}
            {isBranch(node) ? (
              <span
                aria-hidden="true"
                className="kou-tree-toggle"
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(node.id);
                }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M4.5 3l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            ) : <span aria-hidden="true" className="kou-tree-toggle" />}
            {checked ? (
              <span
                aria-hidden="true"
                className="kou-tree-check"
                onClick={(e) => {
                  e.stopPropagation();
                  check(row);
                }}
              >
                <span className="kou-tick" data-state={state} />
              </span>
            ) : null}
            <span className="flex-1 min-w-0 truncate">{node.label}</span>
            {node.hint ? <span className="kou-tree-hint kou-tabular">{node.hint}</span> : null}
          </div>
        );
      })}
    </div>
  );
}

export interface KouTreeSelectProps {
  nodes: readonly KouTreeNode[];
  /** Id of the picked node, or an empty string */
  value: string;
  onChange: (next: string) => void;
  /** Only last-level nodes can be picked */
  leafOnly?: boolean;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
}

/** Picks one node of a tree and shows the whole way to it. */
export function KouTreeSelect({ nodes, value, onChange, leafOnly = false, placeholder, disabled, className, ...rest }: KouTreeSelectProps) {
  const { t } = useKouLocale();
  const [open, setOpenState] = useState(false);
  const [query, setQuery] = useState("");
  const treeRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  // autoFocus would come too early: the popup is not on screen yet
  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);
  const path = value ? treePath(nodes, value) : [];
  const found = filterTree(nodes, query);
  const searching = query.trim() !== "";

  const setOpen = (next: boolean) => {
    setOpenState(next);
    if (!next) setQuery("");
  };
  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <PickerShell
      open={open}
      setOpen={setOpen}
      filled={value !== ""}
      prose
      text={value ? path.map((node) => node.label).join(" / ") || value : placeholder ?? t("pickOption")}
      label={rest["aria-label"]}
      invalid={rest["aria-invalid"]}
      disabled={disabled}
      className={className}
      icon={
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="kou-caret shrink-0">
          <path d="M3.5 5.25L7 8.75l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      }
      footer={<KouButton size="sm" variant="ghost" disabled={value === ""} onClick={() => pick("")}>{t("clear")}</KouButton>}
    >
      <div className="kou-tree-select">
        <input
          ref={searchRef}
          autoComplete="off"
          aria-label={t("search")}
          placeholder={t("search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowDown" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            treeRef.current?.querySelector<HTMLElement>('[role="treeitem"][tabindex="0"]')?.focus();
          }}
          className="kou-search"
        />
        <div ref={treeRef} className="kou-tree-select-list">
          {found.length > 0 ? (
            <KouTree key={query} label={rest["aria-label"] ?? t("pickOption")} nodes={found} selectedId={value} onSelect={pick} leafOnly={leafOnly} defaultExpanded={searching ? "all" : nodes.length === 1 ? [nodes[0].id] : []} />
          ) : <div className="kou-no-match">{t("noMatch")}</div>}
        </div>
      </div>
    </PickerShell>
  );
}
