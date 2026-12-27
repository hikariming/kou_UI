import { Search, Terminal } from "lucide-react";
import {
  KouBrandMark,
  KouChip,
  KouKbd,
  useKouTheme
} from "@kou-ui/react";

export type PortalSection =
  | "home"
  | "design"
  | "guide"
  | "components"
  | "theme-lab";

export interface PortalNavbarProps {
  activeSection: PortalSection;
  onNavigate: (section: PortalSection) => void;
  onOpenCommand: () => void;
}

const NAV_LINKS: readonly { id: PortalSection; label: string }[] = [
  { id: "home", label: "首页" },
  { id: "design", label: "设计理念" },
  { id: "guide", label: "研发指南" },
  { id: "components", label: "组件文档" },
  { id: "theme-lab", label: "主题工坊" }
];

export function PortalNavbar({
  activeSection,
  onNavigate,
  onOpenCommand
}: PortalNavbarProps) {
  const { officialThemes, activePresetId, setPreset, seeds } = useKouTheme();

  return (
    <header
      className="sticky top-0 z-40 w-full backdrop-blur-md"
      style={{
        backgroundColor: "var(--sh-bg)",
        color: "var(--sh-fg)",
        borderBottom: "1px solid var(--sh-line)"
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
        {/* Left: Brand Identity + Global Search Trigger */}
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2.5 cursor-pointer shrink-0 text-left"
          >
            <span
              className="w-7 h-7 flex items-center justify-center"
              style={{
                backgroundColor: "var(--sh-active)",
                border: "1px solid var(--sh-line)",
                borderRadius: "var(--ctrl-radius)",
                color: "var(--sh-fg)"
              }}
            >
              <KouBrandMark size={15} />
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-semibold tracking-tight">kou_UI</span>
              <span
                className="text-xs font-mono hidden sm:inline"
                style={{ color: "var(--sh-subtle)" }}
              >
                扣 · 皇 · 工
              </span>
            </div>
          </button>

          <span
            className="font-mono text-xs px-1.5 py-0.5 hidden md:inline-block"
            style={{
              border: "1px solid var(--sh-line)",
              borderRadius: "var(--chip-radius)",
              color: "var(--sh-muted)"
            }}
          >
            v0.1.0
          </span>

          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden md:flex items-center justify-between gap-3 px-2.5 py-1.5 text-xs cursor-pointer w-36 2xl:w-52 shrink"
            style={{
              backgroundColor: "var(--sh-surface)",
              border: "1px solid var(--sh-line)",
              borderRadius: "var(--ctrl-radius)",
              color: "var(--sh-muted)"
            }}
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <Search size={13} className="shrink-0" />
              <span className="truncate">搜索文档...</span>
            </span>
            <KouKbd tone="sidebar">⌘K</KouKbd>
          </button>
        </div>

        {/* Center: Primary Portal Sections */}
        <nav className="flex items-center gap-1 shrink-0" aria-label="主导航">
          {NAV_LINKS.map((link) => {
            const active = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className="relative px-3 py-1.5 text-xs whitespace-nowrap cursor-pointer transition-colors"
                style={{
                  borderRadius: "var(--ctrl-radius)",
                  backgroundColor: active ? "var(--sh-active)" : "transparent",
                  color: active ? "var(--sh-fg)" : "var(--sh-muted)",
                  fontWeight: active ? 600 : 400
                }}
              >
                {link.label}
                {active ? (
                  <span
                    className="absolute left-2.5 right-2.5 -bottom-[11px] h-[2px]"
                    style={{ backgroundColor: "var(--sh-indicator)" }}
                  />
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Right: Instant Official Theme Switcher */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <div
            className="inline-flex items-center p-0.5 gap-0.5"
            style={{
              backgroundColor: "var(--sh-surface)",
              border: "1px solid var(--sh-line)",
              borderRadius: "var(--ctrl-radius)"
            }}
          >
            {officialThemes.map((preset) => {
              const selected = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setPreset(preset.id)}
                  title={`${preset.name} (${preset.nameEn})`}
                  className="inline-flex items-center gap-1.5 px-2 py-1 text-xs cursor-pointer transition-colors whitespace-nowrap"
                  style={{
                    borderRadius: "var(--chip-radius)",
                    backgroundColor: selected ? "var(--sh-active)" : "transparent",
                    color: selected ? "var(--sh-fg)" : "var(--sh-muted)",
                    fontWeight: selected ? 600 : 400
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: preset.seeds.accent,
                      boxShadow: "0 0 0 1px rgba(255,255,255,0.28)"
                    }}
                  />
                  <span>{preset.name}</span>
                </button>
              );
            })}
            {activePresetId === "custom" ? (
              <span
                className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-mono whitespace-nowrap"
                style={{ color: "var(--sh-fg)" }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seeds.accent }}
                />
                自定义
              </span>
            ) : null}
          </div>

          <span className="hidden 2xl:inline-flex">
            <KouChip mono className="!border-white/15 !text-white/75">
              <Terminal size={11} /> MIT
            </KouChip>
          </span>
        </div>
      </div>
    </header>
  );
}
