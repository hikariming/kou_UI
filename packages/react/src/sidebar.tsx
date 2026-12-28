import { useEffect, useRef, useState, type ReactNode } from "react";
import { KouMenu, type KouMenuItem } from "./menu.js";
import { KouDrawer } from "./navigation.js";
import { KouKbd, KouProgressRing } from "./primitives.js";
import { KouBrandMark } from "./shell.js";
import { useKouLocale } from "./locale-context.js";

/** Same as a menu item, so entries can have headings, counts and children */
export type KouNavItem = KouMenuItem;

export interface KouWorkspaceGaugeItem {
  id: string;
  name: string;
  score: number;
}

export interface KouSidebarProps {
  brandName?: string;
  brandMark?: ReactNode;
  /** Makes the brand a link */
  brandHref?: string;
  /** Small control next to the brand, such as notifications */
  brandAction?: ReactNode;
  /** Name of the navigation for screen readers */
  navLabel?: string;
  items: readonly KouNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  workspacesLabel?: string;
  workspaces?: readonly KouWorkspaceGaugeItem[];
  onSelectWorkspace?: (id: string) => void;
  searchPlaceholder?: string;
  onOpenCommand?: () => void;
  /** Bottom area, for the account or theme controls */
  footer?: ReactNode;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
}

function Brand({ name, mark, href, compact = false }: { name: string; mark?: ReactNode; href?: string; compact?: boolean }) {
  const content = (
    <>
      <span
        className="w-6 h-6 shrink-0 flex items-center justify-center"
        style={{
          backgroundColor: "var(--sh-active)",
          border: "1px solid var(--sh-line)",
          borderRadius: "var(--ctrl-radius)"
        }}
      >
        {mark ?? <KouBrandMark size={14} />}
      </span>
      {compact ? null : <span className="truncate">{name}</span>}
    </>
  );
  const className = "kou-hit min-w-0 flex items-center gap-2.5 text-[13px] font-semibold";
  return href ? (
    <a href={href} title={name} className={className}>
      {content}
    </a>
  ) : (
    <span className={className}>{content}</span>
  );
}

export function KouSidebar({
  brandName = "kou_UI",
  brandMark,
  brandHref,
  brandAction,
  navLabel,
  items,
  activeId,
  onSelect,
  workspacesLabel,
  workspaces = [],
  onSelectWorkspace,
  searchPlaceholder: givenSearch,
  onOpenCommand,
  footer,
  collapsed = false,
  onToggleCollapsed
}: KouSidebarProps) {
  const { t } = useKouLocale();
  const searchPlaceholder = givenSearch ?? t("search");
  const toggle = onToggleCollapsed ? (
    <button
      type="button"
      onClick={onToggleCollapsed}
      aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
      title={collapsed ? t("expandSidebar") : t("collapseSidebar")}
      className="kou-menu-item w-6 h-6 shrink-0 flex items-center justify-center cursor-pointer"
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <rect x="2" y="2.5" width="12" height="11" rx="2" />
        <path d="M6 2.5v11" />
      </svg>
    </button>
  ) : null;

  return (
    <aside
      className="h-full shrink-0 flex flex-col text-xs"
      style={{ width: collapsed ? 60 : 232, color: "var(--sh-fg)" }}
    >
      <div className={`shrink-0 px-3 pt-3.5 ${collapsed ? "flex flex-col items-center gap-3" : "space-y-3.5"}`}>
        <div className={collapsed ? "contents" : "pl-1.5 flex items-center justify-between gap-2"}>
          <Brand name={brandName} mark={brandMark} href={brandHref} compact={collapsed} />
          <div className={`flex items-center gap-0.5 ${collapsed ? "flex-col" : ""}`}>
            {brandAction}
            {toggle}
          </div>
        </div>
        {onOpenCommand ? (
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label={searchPlaceholder}
            title={`${searchPlaceholder} ⌘K`}
            className={`kou-side-search h-8 flex items-center gap-2 cursor-pointer ${collapsed ? "w-8 justify-center" : "w-full px-2.5"}`}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" />
              <path d="M10.5 10.5l3 3" />
            </svg>
            {collapsed ? null : (
              <>
                <span className="flex-1 text-left truncate">{searchPlaceholder}</span>
                <KouKbd tone="sidebar">⌘K</KouKbd>
              </>
            )}
          </button>
        ) : null}
      </div>

      <div className="kou-side-scroll flex-1 min-h-0 overflow-y-auto px-3 py-3.5">
        <KouMenu label={navLabel ?? t("navigation")} items={items} activeId={activeId} onSelect={onSelect} collapsed={collapsed} />
        {workspaces.length > 0 ? (
          <div className="mt-3.5 pt-3.5" style={{ borderTop: "1px solid var(--sh-line)" }}>
            {collapsed ? null : (
              <div className="px-2.5 pb-1.5 flex justify-between" style={{ color: "var(--sh-subtle)" }}>
                {workspacesLabel ?? t("workspaces")}
                <span className="kou-tabular">{workspaces.length}</span>
              </div>
            )}
            {workspaces.map((ws) => (
              <button
                key={ws.id}
                type="button"
                title={`${ws.name} ${ws.score}`}
                onClick={() => onSelectWorkspace?.(ws.id)}
                className={`kou-nav-item w-full px-2.5 flex items-center gap-2.5 cursor-pointer text-left ${collapsed ? "justify-center" : ""}`}
              >
                <KouProgressRing value={ws.score} size={13} strokeWidth={1.5} tone="sidebar" />
                {collapsed ? null : (
                  <>
                    <span className="flex-1 truncate font-mono">{ws.name}</span>
                    <span className="kou-tabular" style={{ color: "var(--sh-subtle)" }}>{ws.score}</span>
                  </>
                )}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {footer ? (
        <div className="shrink-0 mx-3 py-2.5" style={{ borderTop: "1px solid var(--sh-line)" }}>
          {footer}
        </div>
      ) : null}
    </aside>
  );
}

export interface KouAppShellProps {
  sidebar: Omit<KouSidebarProps, "collapsed" | "onToggleCollapsed">;
  defaultCollapsed?: boolean;
  /** Pass both to control the sidebar from outside */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Replaces the sidebar on wide screens with a bar across the top */
  topBar?: ReactNode;
  /** Controls shown next to the menu button on small screens */
  mobileActions?: ReactNode;
  /** When this changes, the content scrolls back to the top */
  pageKey?: string;
  children: ReactNode;
}

/**
 * Full-page frame: a dark tray holding one rounded sheet. The sheet scrolls, the tray stays.
 * On small screens the sidebar becomes a drawer.
 */
export function KouAppShell({
  sidebar,
  defaultCollapsed = false,
  collapsed: controlled,
  onCollapsedChange,
  topBar,
  mobileActions,
  pageKey,
  children
}: KouAppShellProps) {
  const { t } = useKouLocale();
  const [inner, setInner] = useState(defaultCollapsed);
  const [menuOpen, setMenuOpen] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);
  const collapsed = controlled ?? inner;

  useEffect(() => {
    sheetRef.current?.scrollTo({ top: 0 });
    setMenuOpen(false);
  }, [pageKey]);

  return (
    <div className={`kou-shell h-dvh flex flex-col ${topBar ? "" : "lg:flex-row"}`}>
      <div className="lg:hidden shrink-0 h-13 px-4 flex items-center gap-1">
        <Brand name={sidebar.brandName ?? "kou_UI"} mark={sidebar.brandMark} href={sidebar.brandHref} />
        <div className="ml-auto flex items-center gap-1">
          {mobileActions}
          <button
            type="button"
            aria-label={t("openMenu")}
            onClick={() => setMenuOpen(true)}
            className="kou-menu-item kou-touch w-9 h-9 flex items-center justify-center cursor-pointer"
          >
            <svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              <path d="M2.5 5h11M2.5 11h11" />
            </svg>
          </button>
        </div>
      </div>
      {topBar ? (
        <div className="hidden lg:block shrink-0">{topBar}</div>
      ) : (
        <div className="hidden lg:block shrink-0">
          <KouSidebar
            {...sidebar}
            collapsed={collapsed}
            onToggleCollapsed={() => {
              setInner(!collapsed);
              onCollapsedChange?.(!collapsed);
            }}
          />
        </div>
      )}
      <main
        ref={sheetRef}
        className={`kou-viewport flex-1 min-w-0 min-h-0 overflow-y-auto ${topBar ? "is-under-bar" : ""}`}
      >
        {children}
      </main>
      <KouDrawer open={menuOpen} onClose={() => setMenuOpen(false)} title={t("menu")} tone="tray">
        {sidebar.onOpenCommand ? (
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              sidebar.onOpenCommand?.();
            }}
            className="kou-side-search kou-touch w-full h-10 px-3 flex items-center gap-2.5 text-sm cursor-pointer"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" />
              <path d="M10.5 10.5l3 3" />
            </svg>
            {sidebar.searchPlaceholder ?? t("search")}
          </button>
        ) : null}
        <KouMenu
          label={sidebar.navLabel ?? t("navigation")}
          items={sidebar.items}
          activeId={sidebar.activeId}
          onSelect={(id) => {
            setMenuOpen(false);
            sidebar.onSelect(id);
          }}
        />
      </KouDrawer>
    </div>
  );
}
