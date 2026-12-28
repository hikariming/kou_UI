import { useMemo, useState, type ReactNode } from "react";
import { Bell, LogOut, Search, Settings, SlidersHorizontal, UserRound } from "lucide-react";
import {
  KouAppShell,
  KouAvatar,
  KouBrandMark,
  KouCommandDialog,
  KouDropdown,
  KouViewportHeader
} from "@kou-ui/react";
import { SiteControls } from "../components/SiteControls.js";
import { DEMO_NAV, demoTitle } from "./nav.js";
import { SettingsDrawer, useLayoutSettings } from "./settings.js";
import { HeaderSlot, openDemo, USER_NAME } from "./shared.js";

const NOTICES = [
  { title: "林岚 评论了你的文档", time: "5 分钟前" },
  { title: "“春季改版”任务明天到期", time: "1 小时前" },
  { title: "系统将在今晚 23:00 维护", time: "3 小时前" }
] as const;

function NoticeMenu() {
  return (
    <KouDropdown
      label="消息"
      width={300}
      triggerClassName="kou-menu-item w-6 h-6"
      align="left"
      trigger={
        <span className="relative">
          <Bell size={14} />
          <span
            className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: "var(--mark-alert)" }}
          />
        </span>
      }
    >
      {(close) => (
        <>
          {NOTICES.map((notice) => (
            <div
              key={notice.title}
              className="px-3 py-2.5"
              style={{ borderBottom: "1px solid var(--rule)" }}
            >
              <div>{notice.title}</div>
              <div className="text-xs" style={{ color: "var(--ink-3)" }}>
                {notice.time}
              </div>
            </div>
          ))}
          <button
            type="button"
            className="kou-btn-ghost w-full py-2 cursor-pointer"
            onClick={() => {
              close();
              openDemo("messages");
            }}
          >
            查看全部
          </button>
        </>
      )}
    </KouDropdown>
  );
}

function AccountMenu({ compact }: { compact: boolean }) {
  return (
    <KouDropdown
      label="账户"
      align="left"
      triggerClassName={`kou-menu-item h-8 gap-2 ${compact ? "w-8" : "px-1.5"}`}
      trigger={
        <>
          <KouAvatar name={USER_NAME} size={22} />
          {compact ? null : USER_NAME}
        </>
      }
      items={[
        { id: "profile", label: "个人中心", icon: <UserRound size={14} />, onSelect: () => openDemo("profile") },
        { id: "settings", label: "个人设置", icon: <SlidersHorizontal size={14} />, onSelect: () => openDemo("settings") },
        { id: "logout", label: "退出登录", icon: <LogOut size={14} />, onSelect: () => openDemo("login") }
      ]}
    />
  );
}

function TopNav({ activeId }: { activeId: string }) {
  return (
    <nav aria-label="示例页面" className="hidden lg:flex items-center gap-1 min-w-0 text-xs">
      {DEMO_NAV.map((item) => {
        const active = item.id === activeId || item.children?.some((child) => child.id === activeId);
        const style = active ? { color: "var(--sh-fg)", fontWeight: 600 } : undefined;
        return item.children ? (
          <KouDropdown
            key={item.id}
            label={item.label}
            align="left"
            triggerClassName="kou-menu-item h-8 px-2 whitespace-nowrap"
            trigger={<span style={style}>{item.label}</span>}
            items={item.children.map((child) => ({
              id: child.id,
              label: child.label,
              onSelect: () => openDemo(child.id)
            }))}
          />
        ) : (
          <button
            key={item.id}
            type="button"
            onClick={() => openDemo(item.id)}
            className="kou-menu-item h-8 px-2 whitespace-nowrap cursor-pointer"
            style={style}
          >
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

export function DemoShell({ activeId, children }: { activeId: string; children: ReactNode }) {
  const { settings, update } = useLayoutSettings();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const heading = demoTitle(activeId);

  const commands = useMemo(
    () =>
      DEMO_NAV.flatMap((item) =>
        (item.children ?? [item]).map((page) => ({
          id: page.id,
          group: item.children ? item.label : "常用",
          label: page.label,
          icon: item.icon,
          onSelect: () => openDemo(page.id)
        }))
      ),
    []
  );

  const topBar =
    settings.nav === "top" ? (
      <div className="h-13 px-5 flex items-center gap-6 text-xs">
        <a href="../" title="返回官网" className="flex items-center gap-2 text-[13px] font-semibold">
          <KouBrandMark size={18} />
          kou_UI
        </a>
        <TopNav activeId={activeId} />
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="搜索页面"
            title="搜索 ⌘K"
            onClick={() => setCmdOpen(true)}
            className="kou-menu-item w-7 h-7 flex items-center justify-center cursor-pointer"
          >
            <Search size={15} />
          </button>
          <NoticeMenu />
          <SiteControls />
          <AccountMenu compact={false} />
        </div>
      </div>
    ) : undefined;

  return (
    <>
      <KouAppShell
        pageKey={activeId}
        collapsed={settings.collapsed}
        onCollapsedChange={(collapsed) => update({ collapsed })}
        topBar={topBar}
        mobileActions={<SiteControls size={36} />}
        sidebar={{
          brandHref: "../",
          brandAction: <NoticeMenu />,
          navLabel: "示例页面",
          items: DEMO_NAV,
          activeId,
          onSelect: openDemo,
          searchPlaceholder: "搜索页面",
          onOpenCommand: () => setCmdOpen(true),
          footer: (
            <div className={`flex items-center gap-0.5 ${settings.collapsed ? "flex-col" : ""}`}>
              <AccountMenu compact={settings.collapsed} />
              <span className="flex-1" />
              <SiteControls />
            </div>
          )
        }}
      >
        <KouViewportHeader
          category={heading.parent}
          title={heading.title}
          actions={
            <>
              <div ref={setSlot} className="flex flex-wrap items-center gap-2 empty:hidden" />
              <button
                type="button"
                aria-label="页面设置"
                title="页面设置"
                onClick={() => setSettingsOpen(true)}
                className="kou-btn-ghost w-8 h-8 hidden lg:inline-flex items-center justify-center cursor-pointer"
              >
                <Settings size={15} />
              </button>
            </>
          }
        />
        <HeaderSlot.Provider value={slot}>
          <div className={`kou-on-canvas px-4 sm:px-8 pt-6 pb-10 ${settings.width === "fixed" ? "max-w-[1200px] mx-auto" : ""}`}>
            {children}
            {settings.footer ? (
              <footer className="mt-12 pt-4 text-xs" style={{ color: "var(--ink-3)", borderTop: "1px solid var(--rule)" }}>
                示例数据均为虚构，刷新后恢复。
              </footer>
            ) : null}
          </div>
        </HeaderSlot.Provider>
      </KouAppShell>
      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={update}
      />
      <KouCommandDialog open={cmdOpen} onOpenChange={setCmdOpen} items={commands} placeholder="搜索页面" />
    </>
  );
}
