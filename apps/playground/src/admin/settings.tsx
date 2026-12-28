import { useCallback, useState, type ReactNode } from "react";
import { accentForMode } from "@kou-ui/tokens";
import {
  KouAccentPicker,
  KouButton,
  KouDrawer,
  KouSegmented,
  KouSwitch,
  useKouTheme
} from "@kou-ui/react";

export interface LayoutSettings {
  nav: "side" | "top";
  width: "fluid" | "fixed";
  collapsed: boolean;
  footer: boolean;
}

const DEFAULTS: LayoutSettings = { nav: "side", width: "fluid", collapsed: false, footer: true };
const STORAGE_KEY = "kou_demo_layout_v1";

function load(): LayoutSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<LayoutSettings>;
    return { ...DEFAULTS, ...saved };
  } catch {
    return DEFAULTS;
  }
}

export function useLayoutSettings() {
  const [settings, setSettings] = useState(load);
  const update = useCallback((patch: Partial<LayoutSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Settings still apply for this visit when storage is unavailable
      }
      return next;
    });
  }, []);
  return { settings, update };
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 text-[13px]">
      {label}
      {children}
    </div>
  );
}

function ModePreview({ dark }: { dark: boolean }) {
  const base = useKouTheme().accent;
  const accent = accentForMode(base, dark ? "dark" : "light");
  const [side, sheet, line] = dark
    ? ["#08090b", "#17181c", "#3a3d45"]
    : ["#111317", "#ffffff", "#d9dce1"];
  return (
    <svg viewBox="0 0 120 72" className="block w-full" aria-hidden="true">
      <rect width="120" height="72" rx="4" fill={side} />
      <rect x="28" y="3" width="89" height="66" rx="4" fill={sheet} />
      <rect x="6" y="10" width="16" height="4" rx="2" fill="#a5a9b2" />
      <rect x="6" y="20" width="13" height="3" rx="1.5" fill="#5b606b" />
      <rect x="6" y="28" width="15" height="3" rx="1.5" fill="#5b606b" />
      <path d="M34 13.5h77M34 34.5h77" stroke={line} />
      <rect x="34" y="19" width="22" height="8" rx="2" fill={line} />
      <path d="M42 57l14-9 14 5 16-11 20 6" fill="none" stroke={accent} strokeWidth="2" />
    </svg>
  );
}

export function SettingsDrawer({
  open,
  onClose,
  settings,
  onChange
}: {
  open: boolean;
  onClose: () => void;
  settings: LayoutSettings;
  onChange: (patch: Partial<LayoutSettings>) => void;
}) {
  const { mode, setMode, setPreset, seeds, updateSeeds } = useKouTheme();
  return (
    <KouDrawer
      open={open}
      onClose={onClose}
      title="页面设置"
      footer={
        <KouButton
          onClick={() => {
            onChange(DEFAULTS);
            setPreset("kou-light");
          }}
        >
          恢复默认
        </KouButton>
      }
    >
      <section className="space-y-3">
        <h3 className="text-[13px] font-semibold">外观</h3>
        <div className="grid grid-cols-2 gap-3">
          {(["light", "dark"] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={mode === item}
              onClick={() => setMode(item)}
              className="p-1.5 pb-2 text-[13px] cursor-pointer"
              style={{
                borderRadius: "var(--panel-radius)",
                border: `2px solid ${mode === item ? "var(--accent)" : "var(--rule)"}`
              }}
            >
              <ModePreview dark={item === "dark"} />
              <span className="block pt-2">{item === "light" ? "亮色" : "暗色"}</span>
            </button>
          ))}
        </div>
        <Row label="主色和侧边栏"><KouAccentPicker sidebar className="kou-btn-ghost w-8 h-8" /></Row>
      </section>
      <section className="space-y-4">
        <h3 className="text-[13px] font-semibold">布局</h3>
        <Row label="导航位置">
          <KouSegmented
            value={settings.nav}
            onChange={(nav) => onChange({ nav })}
            options={[
              { value: "side", label: "左侧" },
              { value: "top", label: "顶部" }
            ]}
          />
        </Row>
        <Row label="内容宽度">
          <KouSegmented
            value={settings.width}
            onChange={(width) => onChange({ width })}
            options={[
              { value: "fluid", label: "铺满" },
              { value: "fixed", label: "定宽" }
            ]}
          />
        </Row>
        <Row label="圆角">
          <KouSegmented
            value={seeds.radius}
            onChange={(radius) => updateSeeds({ radius })}
            options={[
              { value: "sharp", label: "直角" },
              { value: "crisp", label: "小" },
              { value: "soft", label: "大" }
            ]}
          />
        </Row>
        <Row label="收起侧边栏">
          <KouSwitch
            label="收起侧边栏"
            checked={settings.collapsed}
            disabled={settings.nav === "top"}
            onChange={(collapsed) => onChange({ collapsed })}
          />
        </Row>
        <Row label="显示页脚">
          <KouSwitch
            label="显示页脚"
            checked={settings.footer}
            onChange={(footer) => onChange({ footer })}
          />
        </Row>
      </section>
    </KouDrawer>
  );
}
