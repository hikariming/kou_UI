import { useState, type ReactNode } from "react";
import { KouButton, KouKbd, KouProgressRing } from "./primitives.js";

/**
 * kou_UI Official Brand Emblem (扣 · 皇 · 工)
 * Precision mortise-and-tenon clasp ("扣") framed inside a Kyoto imperial seal octagon.
 */
export function KouBrandMark({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M5.2 1.8H12.8L16.2 5.2V12.8L12.8 16.2H5.2L1.8 12.8V5.2L5.2 1.8Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M6.2 6.2H11.8V9H6.2V11.8H11.8"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface KouNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
}

export interface KouWorkspaceGaugeItem {
  id: string;
  name: string;
  score: number;
}

export interface KouSidebarProps {
  brandName?: string;
  brandSubtitle?: string;
  brandMark?: ReactNode;
  navSectionLabel?: string;
  items: readonly KouNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  workspacesLabel?: string;
  workspaces?: readonly KouWorkspaceGaugeItem[];
  onSelectWorkspace?: (id: string) => void;
  searchPlaceholder?: string;
  onOpenCommand?: () => void;
  userInitial?: string;
  userLabel?: string;
  statusText?: string;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
}

export function KouSidebar({
  brandName = "kou_UI",
  brandSubtitle,
  brandMark,
  navSectionLabel = "导航台账",
  items,
  activeId,
  onSelect,
  workspacesLabel = "纳管空间",
  workspaces = [],
  onSelectWorkspace,
  searchPlaceholder = "检索或跳转...",
  onOpenCommand,
  userInitial = "K",
  userLabel = "扣子 · ARCHITECT",
  statusText = "ONLINE",
  collapsed = false,
  onToggleCollapsed
}: KouSidebarProps) {
  return (
    <aside
      className={`w-full ${
        collapsed ? "lg:w-[62px] px-2.5" : "lg:w-[236px] px-3"
      } shrink-0 py-3.5 flex flex-col justify-between transition-all duration-150`}
    >
      <div className="space-y-3.5">
        {/* Brand Header + Collapse Rail Toggle */}
        <div className="flex items-center justify-between px-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-6 h-6 shrink-0 flex items-center justify-center"
              style={{
                backgroundColor: "var(--sh-active)",
                border: "1px solid var(--sh-line)",
                borderRadius: "var(--ctrl-radius)",
                color: "var(--sh-fg)"
              }}
            >
              {brandMark ?? <KouBrandMark size={14} />}
            </div>
            {!collapsed ? (
              <div className="truncate">
                <div className="text-xs font-semibold tracking-tight leading-tight">
                  {brandName}
                </div>
                {brandSubtitle ? (
                  <div className="text-xs font-mono truncate" style={{ color: "var(--sh-subtle)" }}>
                    {brandSubtitle}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {onToggleCollapsed ? (
            <button
              type="button"
              onClick={onToggleCollapsed}
              title={collapsed ? "展开侧边栏" : "折叠为极窄图标栏"}
              className="p-1 cursor-pointer opacity-70 hover:opacity-100"
              style={{ color: "var(--sh-muted)", borderRadius: "var(--chip-radius)" }}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.4" />
                <line x1="6" y1="2.5" x2="6" y2="13.5" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
          ) : null}
        </div>

        {/* Recessed Command Search Trigger */}
        {onOpenCommand ? (
          <button
            type="button"
            onClick={onOpenCommand}
            title={`${searchPlaceholder} (⌘K)`}
            className={`w-full px-2.5 py-1.5 flex items-center ${
              collapsed ? "justify-center" : "justify-between"
            } text-xs cursor-pointer`}
            style={{
              backgroundColor: "var(--sh-surface)",
              border: "1px solid var(--sh-line)",
              borderRadius: "var(--ctrl-radius)",
              color: "var(--sh-muted)"
            }}
          >
            <span className="flex items-center gap-2 min-w-0">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none" className="shrink-0">
                <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M10.5 10.5L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              {!collapsed ? <span className="truncate">{searchPlaceholder}</span> : null}
            </span>
            {!collapsed ? <KouKbd tone="sidebar">⌘K</KouKbd> : null}
          </button>
        ) : null}

        {/* Primary Navigation */}
        <div className="space-y-0.5 text-xs">
          {!collapsed && navSectionLabel ? (
            <div className="px-2 pb-1 text-xs" style={{ color: "var(--sh-subtle)" }}>
              {navSectionLabel}
            </div>
          ) : null}
          <nav className="space-y-0.5" aria-label={navSectionLabel}>
            {items.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-current={active ? "page" : undefined}
                  onClick={() => onSelect(item.id)}
                  className={`kou-nav-item ${active ? "is-active" : ""} w-full px-2.5 py-1.5 flex items-center ${
                    collapsed ? "justify-center" : "justify-between"
                  } gap-2 cursor-pointer text-left`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0 opacity-90">{item.icon}</span>
                    {!collapsed ? <span className="truncate">{item.label}</span> : null}
                  </span>
                  {!collapsed && item.badge !== undefined ? (
                    <span className="font-mono text-xs kou-tabular" style={{ color: "var(--sh-subtle)" }}>
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sub-Workspaces / Repositories with Monochrome Instrument Rings */}
        {workspaces.length > 0 ? (
          <div className="pt-3 space-y-1 text-xs" style={{ borderTop: "1px solid var(--sh-line)" }}>
            {!collapsed ? (
              <div
                className="px-2 pb-0.5 flex items-center justify-between"
                style={{ color: "var(--sh-subtle)" }}
              >
                <span>{workspacesLabel}</span>
                <span className="font-mono">{workspaces.length}</span>
              </div>
            ) : null}
            <div className="space-y-0.5">
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  title={`${ws.name} (${ws.score})`}
                  onClick={() => onSelectWorkspace?.(ws.id)}
                  className={`kou-nav-item w-full px-2.5 py-1.5 flex items-center ${
                    collapsed ? "justify-center" : "justify-between"
                  } gap-2 cursor-pointer text-left`}
                >
                  <span className="flex items-center gap-2 min-w-0 font-mono">
                    <KouProgressRing value={ws.score} size={13} strokeWidth={1.5} tone="sidebar" />
                    {!collapsed ? <span className="truncate">{ws.name}</span> : null}
                  </span>
                  {!collapsed ? (
                    <span className="font-mono kou-tabular" style={{ color: "var(--sh-subtle)" }}>
                      {ws.score}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Bottom Identity & Guard Status Capsule */}
      <div
        className={`pt-3 mt-4 flex items-center ${
          collapsed ? "justify-center" : "justify-between"
        } gap-2 px-1.5 text-xs`}
        style={{ borderTop: "1px solid var(--sh-line)" }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-6 h-6 shrink-0 flex items-center justify-center font-mono text-xs font-semibold rounded-full"
            style={{
              backgroundColor: "var(--sh-active)",
              border: "1px solid var(--sh-line)",
              color: "var(--sh-fg)"
            }}
          >
            {userInitial}
          </span>
          {!collapsed ? (
            <span className="text-xs font-medium truncate" style={{ color: "var(--sh-fg)" }}>
              {userLabel}
            </span>
          ) : null}
        </div>
        {!collapsed && statusText ? (
          <span
            className="font-mono text-xs px-1.5 py-0.5 shrink-0"
            style={{
              backgroundColor: "var(--sh-surface)",
              border: "1px solid var(--sh-line)",
              borderRadius: "var(--chip-radius)",
              color: "var(--sh-muted)"
            }}
          >
            {statusText}
          </span>
        ) : null}
      </div>
    </aside>
  );
}

export interface KouAppShellProps {
  sidebar: Omit<KouSidebarProps, "collapsed" | "onToggleCollapsed">;
  defaultCollapsed?: boolean;
  children: ReactNode;
}

export function KouAppShell({
  sidebar,
  defaultCollapsed = false,
  children
}: KouAppShellProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  return (
    <div className="kou-shell min-h-screen flex flex-col lg:flex-row">
      <KouSidebar
        {...sidebar}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
      />
      <main className="flex-1 min-w-0 kou-viewport flex flex-col">
        {children}
      </main>
    </div>
  );
}

export interface KouHeaderAction {
  label: string;
  shortcut?: string;
  icon?: ReactNode;
  onClick: () => void;
}

export interface KouViewportHeaderProps {
  category?: string;
  title: string;
  meta?: string;
  secondaryActions?: readonly KouHeaderAction[];
  /** Enforces Taste-Skill rule: at most ONE filled primary CTA in the viewport header */
  primaryAction?: KouHeaderAction;
}

export function KouViewportHeader({
  category,
  title,
  meta,
  secondaryActions = [],
  primaryAction
}: KouViewportHeaderProps) {
  return (
    <header
      className="px-6 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3"
      style={{ borderBottom: "1px solid var(--rule)" }}
    >
      <div className="flex items-center gap-2 text-xs min-w-0">
        {category ? (
          <>
            <span style={{ color: "var(--ink-2)" }}>{category}</span>
            <span style={{ color: "var(--ink-3)" }}>/</span>
          </>
        ) : null}
        <span className="font-semibold truncate">{title}</span>
        {meta ? (
          <span className="font-mono hidden sm:inline" style={{ color: "var(--ink-3)" }}>
            · {meta}
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        {secondaryActions.map((act) => (
          <KouButton
            key={act.label}
            variant="secondary"
            icon={act.icon}
            shortcut={act.shortcut}
            onClick={act.onClick}
          >
            {act.label}
          </KouButton>
        ))}
        {primaryAction ? (
          <KouButton
            variant="primary"
            icon={primaryAction.icon}
            shortcut={primaryAction.shortcut}
            onClick={primaryAction.onClick}
          >
            {primaryAction.label}
          </KouButton>
        ) : null}
      </div>
    </header>
  );
}

export interface KouSpecItem {
  label: string;
  value: string;
  note?: string;
}

export interface KouFocalMetricProps {
  caption: string;
  value: string | number;
  verdict: string;
  verdictTone?: "alert" | "neutral";
  summary: ReactNode;
  specs: readonly KouSpecItem[];
}

/**
 * Replaces monotonous 4-equal-KPI card grids with an asymmetric 56px primary focal anchor
 * paired with a precision instrument calibration ledger on the right.
 */
export function KouFocalMetric({
  caption,
  value,
  verdict,
  verdictTone = "alert",
  summary,
  specs
}: KouFocalMetricProps) {
  return (
    <section
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-7"
      style={{ borderBottom: "1px solid var(--rule)" }}
    >
      <div className="lg:col-span-7 space-y-3">
        <div className="text-xs font-medium" style={{ color: "var(--ink-2)" }}>
          {caption}
        </div>
        <div className="flex flex-wrap items-baseline gap-4">
          <span
            className="font-mono font-semibold kou-tabular leading-none"
            style={{ fontSize: "56px", letterSpacing: "-0.045em" }}
          >
            {value}
          </span>
          <span
            className="text-sm font-medium"
            style={{
              color: verdictTone === "alert" ? "var(--mark-alert)" : "var(--ink-2)"
            }}
          >
            {verdict}
          </span>
        </div>
        <div className="text-xs sm:text-sm leading-relaxed max-w-xl" style={{ color: "var(--ink-2)" }}>
          {summary}
        </div>
      </div>

      <div
        className="lg:col-span-5 text-xs"
        style={{
          borderTop: "1px solid var(--rule)",
          borderBottom: "1px solid var(--rule)"
        }}
      >
        {specs.map((item, idx) => (
          <div
            key={item.label}
            className="py-2.5 flex items-center justify-between gap-3"
            style={{
              borderBottom: idx < specs.length - 1 ? "1px solid var(--rule)" : "none"
            }}
          >
            <span style={{ color: "var(--ink-2)" }}>{item.label}</span>
            <span className="font-mono font-semibold kou-tabular text-right">
              {item.value}{" "}
              {item.note ? (
                <span className="font-normal" style={{ color: "var(--ink-3)" }}>
                  （{item.note}）
                </span>
              ) : null}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
