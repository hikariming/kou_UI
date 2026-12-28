import { useState } from "react";
import { Compass, Download, Layers, Send } from "lucide-react";
import {
  KouBrandMark,
  KouButton,
  KouChip,
  KouFocalMetric,
  KouKbd,
  KouSidebar,
  KouViewportHeader
} from "@kou-ui/react";
import type { ComponentDocSpec } from "./component-doc-types.js";

function InteractiveSidebarDemo() {
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState("posture");
  return (
    <div
      className="kou-shell flex overflow-hidden min-h-[300px]"
      style={{ borderRadius: "var(--panel-radius)", border: "1px solid var(--rule-strong)" }}
    >
      <KouSidebar
        brandName="示例应用"
        items={[
          { id: "posture", label: "概览", icon: <Compass size={15} />, badge: 23 },
          { id: "arch", label: "项目", icon: <Layers size={15} />, badge: 27 }
        ]}
        activeId={active}
        onSelect={setActive}
        workspaces={[
          { id: "back", name: "core-backend", score: 12 },
          { id: "ui", name: "kou-ui", score: 100 }
        ]}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
        footer={collapsed ? null : <span className="px-2.5" style={{ color: "var(--sh-muted)" }}>示例用户</span>}
      />
      <div className="flex-1 kou-viewport p-6 flex flex-col justify-between">
        <div className="text-xs font-mono" style={{ color: "var(--ink-2)" }}>
          当前选中：{active}
        </div>
      </div>
    </div>
  );
}

export const CORE_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "button",
    category: "通用",
    name: "按钮",
    enName: "KouButton",
    summary: "触发一个操作。分四个层级，可以显示图标和快捷键。",
    importStatement: 'import { KouButton } from "@kou-ui/react";',
    whenToUse: [
      "primary：最重要的操作，每个页面或弹窗只放一个。",
      "secondary：筛选、导出等普通操作。",
      "ghost / link：工具栏和表格行内的次要操作。"
    ],
    demos: [
      {
        id: "btn-hierarchy",
        title: "四个层级",
        description: "只有 primary 使用主题色。",
        tsxCode: `<div className="flex flex-wrap items-center gap-3">
  <KouButton variant="primary" icon={<Send size={13} />} shortcut="⌘E">
    新建报告
  </KouButton>
  <KouButton variant="secondary" icon={<Download size={13} />} shortcut="S">
    导出
  </KouButton>
  <KouButton variant="ghost">取消</KouButton>
  <KouButton variant="link">了解更多</KouButton>
</div>`,
        cssCode: `<button class="kou-btn-primary px-3.5 py-1.5 text-xs">新建报告</button>
<button class="kou-btn-secondary px-3.5 py-1.5 text-xs">导出</button>
<button class="kou-btn-ghost px-3.5 py-1.5 text-xs">取消</button>`,
        render: () => (
          <div className="flex flex-wrap items-center gap-3">
            <KouButton variant="primary" icon={<Send size={13} />} shortcut="⌘E">
              新建报告
            </KouButton>
            <KouButton variant="secondary" icon={<Download size={13} />} shortcut="S">
              导出
            </KouButton>
            <KouButton variant="ghost">取消</KouButton>
            <KouButton variant="link">了解更多</KouButton>
            <KouButton variant="secondary" size="sm" disabled>
              已禁用
            </KouButton>
          </div>
        )
      }
    ],
    props: [
      { prop: "variant", description: "按钮层级", type: '"primary" | "secondary" | "ghost" | "link"', defaultVal: '"secondary"' },
      { prop: "size", description: "按钮大小", type: '"sm" | "md"', defaultVal: '"md"' },
      { prop: "icon", description: "文字前的图标", type: "ReactNode", defaultVal: "-" },
      { prop: "shortcut", description: "文字后的快捷键提示", type: "string", defaultVal: "-" },
      { prop: "loading", description: "显示转圈并忽略点击，宽度不变", type: "boolean", defaultVal: "false" },
      { prop: "disabled", description: "是否禁用", type: "boolean", defaultVal: "false" }
    ],
    tokens: ["--accent", "--accent-hover", "--accent-press", "--accent-fg", "--rule-strong", "--vp-hover", "--ctrl-radius"]
  },
  {
    id: "chip",
    category: "通用",
    name: "标签与按键",
    enName: "KouChip / KouKbd",
    summary: "显示状态、版本或快捷键。需要警示时加一个红点。",
    importStatement: 'import { KouChip, KouKbd } from "@kou-ui/react";',
    whenToUse: [
      "在表格、列表或页头标注状态、分数、版本和快捷键。",
      "只有需要用户马上注意时才打开 alertDot。"
    ],
    demos: [
      {
        id: "chip-basic",
        title: "标签、警示点与按键",
        description: "加上 mono 后数字等宽对齐。",
        tsxCode: `<div className="flex flex-wrap items-center gap-3">
  <KouChip mono alertDot>紧急 · 12 分</KouChip>
  <KouChip mono>达标 · 80 分</KouChip>
  <KouChip>MIT License</KouChip>
  <KouKbd>⌘K</KouKbd>
  <KouKbd>ESC</KouKbd>
</div>`,
        cssCode: `<span class="kou-chip px-2 py-0.5 text-xs font-mono kou-tabular">达标 · 80 分</span>`,
        render: () => (
          <div className="flex flex-wrap items-center gap-3">
            <KouChip mono alertDot>
              紧急 · 12 分
            </KouChip>
            <KouChip mono>达标 · 80 分</KouChip>
            <KouChip>MIT License</KouChip>
            <KouKbd>⌘K</KouKbd>
            <KouKbd>ESC</KouKbd>
          </div>
        )
      }
    ],
    props: [
      { prop: "alertDot", description: "是否显示警示点", type: "boolean", defaultVal: "false" },
      { prop: "mono", description: "是否使用等宽字体", type: "boolean", defaultVal: "false" },
      { prop: "tone (KouKbd)", description: "按键所在的背景", type: '"viewport" | "sidebar" | "onPrimary"', defaultVal: '"viewport"' }
    ],
    tokens: ["--rule-strong", "--ink-2", "--mark-alert", "--chip-radius"]
  },
  {
    id: "brand-mark",
    category: "通用",
    name: "品牌标识",
    enName: "KouBrandMark",
    summary: "kou_UI 的标志，颜色跟随文字。",
    importStatement: 'import { KouBrandMark } from "@kou-ui/react";',
    whenToUse: ["放在侧边栏顶部、登录页或页脚。"],
    demos: [
      {
        id: "brand-sizes",
        title: "不同大小",
        description: "矢量图形，深浅背景都清晰。",
        tsxCode: `<div className="flex items-center gap-5">
  <KouBrandMark size={16} />
  <KouBrandMark size={24} />
  <span style={{ color: "var(--accent)" }}><KouBrandMark size={32} /></span>
</div>`,
        render: () => (
          <div className="flex items-center gap-6">
            <KouBrandMark size={16} />
            <KouBrandMark size={24} />
            <span style={{ color: "var(--accent)" }}>
              <KouBrandMark size={34} />
            </span>
          </div>
        )
      }
    ],
    props: [
      { prop: "size", description: "宽高，单位像素", type: "number", defaultVal: "15" }
    ],
    tokens: ["--sh-fg", "--accent"]
  },
  {
    id: "app-shell",
    category: "布局",
    name: "应用框架",
    enName: "KouAppShell / KouSidebar",
    summary: "底框托住一张圆角内容页，深浅可选，侧边栏可以折叠。",
    importStatement: 'import { KouAppShell, KouSidebar } from "@kou-ui/react";',
    whenToUse: [
      "作为后台系统最外层的框架。",
      "自带搜索入口、分组导航、工作区列表和底部区域，手机上自动变成抽屉。"
    ],
    demos: [
      {
        id: "shell-live",
        title: "可折叠的侧边栏",
        description: "点侧边栏右上角的图标可以折叠。",
        tsxCode: `<KouAppShell
  sidebar={{
    brandName: "示例应用",
    items: navItems,
    activeId,
    onSelect: setActiveId,
    workspaces: [{ id: "back", name: "core-backend", score: 12 }]
  }}
>
  <YourPageContent />
</KouAppShell>`,
        render: () => <InteractiveSidebarDemo />
      }
    ],
    props: [
      { prop: "sidebar", description: "侧边栏配置", type: "Omit<KouSidebarProps, 'collapsed'>", defaultVal: "-" },
      { prop: "sidebar.items", description: "导航项，group 是分组标题，children 是下一级，href 是链接", type: "readonly KouNavItem[]", defaultVal: "-" },
      { prop: "sidebar.footer", description: "侧边栏底部内容", type: "ReactNode", defaultVal: "-" },
      { prop: "defaultCollapsed", description: "初始是否折叠", type: "boolean", defaultVal: "false" },
      { prop: "sidebar.onOpenCommand", description: "点击侧边栏搜索时触发", type: "() => void", defaultVal: "-" },
      { prop: "topBar", description: "用顶部栏代替侧边栏", type: "ReactNode", defaultVal: "-" },
      { prop: "mobileActions", description: "手机上菜单按钮旁的操作", type: "ReactNode", defaultVal: "-" },
      { prop: "pageKey", description: "变化时内容回到顶部", type: "string", defaultVal: "-" }
    ],
    tokens: ["--sh-bg", "--sh-fg", "--sh-active", "--sh-indicator", "--vp-bg", "--vp-margin", "--vp-shadow"]
  },
  {
    id: "viewport-header",
    category: "布局",
    name: "页头",
    enName: "KouViewportHeader",
    summary: "显示页面标题和操作，最多一个主按钮。",
    importStatement: 'import { KouViewportHeader } from "@kou-ui/react";',
    whenToUse: ["放在 KouAppShell 内容区的顶部。"],
    demos: [
      {
        id: "header-demo",
        title: "标题与操作",
        description: "普通操作可以有多个，主操作只有一个。",
        tsxCode: `<KouViewportHeader
  category="项目"
  title="官网改版"
  meta="刚刚更新"
  secondaryActions={[{ label: "分享", shortcut: "S", onClick: () => {} }]}
  primaryAction={{ label: "新建报告", shortcut: "⌘E", onClick: () => {} }}
/>`,
        render: () => (
          <div style={{ border: "1px solid var(--rule-strong)", borderRadius: "var(--panel-radius)" }}>
            <KouViewportHeader
              category="项目"
              title="官网改版"
              meta="刚刚更新"
              secondaryActions={[{ label: "分享", shortcut: "S", onClick: () => {} }]}
              primaryAction={{ label: "新建报告", shortcut: "⌘E", onClick: () => {} }}
            />
          </div>
        )
      }
    ],
    props: [
      { prop: "category", description: "上级分类", type: "string", defaultVal: "-" },
      { prop: "title", description: "页面标题", type: "string", defaultVal: "-" },
      { prop: "meta", description: "标题后的补充信息", type: "string", defaultVal: "-" },
      { prop: "secondaryActions", description: "普通操作", type: "readonly KouHeaderAction[]", defaultVal: "[]" },
      { prop: "primaryAction", description: "主操作，只能有一个", type: "KouHeaderAction", defaultVal: "-" }
    ],
    tokens: ["--rule", "--ink-1", "--ink-2", "--accent"]
  },
  {
    id: "focal-metric",
    category: "布局",
    name: "核心指标",
    enName: "KouFocalMetric",
    summary: "突出一个最重要的数字，其余指标列在右侧。",
    importStatement: 'import { KouFocalMetric } from "@kou-ui/react";',
    whenToUse: ["放在数据页面的最上方，先给结论。"],
    demos: [
      {
        id: "focal-demo",
        title: "一个主指标，几个辅助指标",
        description: "小屏幕上会自动改为上下排列。",
        tsxCode: `<KouFocalMetric
  caption="本月可用率"
  value="99.98%"
  verdict="运行正常"
  verdictTone="neutral"
  summary="比上月提高 0.03 个百分点。"
  specs={[
    { label: "平均响应", value: "38 ms", note: "目标 80 ms" },
    { label: "本月请求", value: "86 万次" }
  ]}
/>`,
        render: () => (
          <KouFocalMetric
            caption="本月可用率"
            value="99.98%"
            verdict="运行正常"
  verdictTone="neutral"
            summary="比上月提高 0.03 个百分点。"
            specs={[
              { label: "平均响应", value: "38 ms", note: "目标 80 ms" },
              { label: "本月请求", value: "86 万次" },
              { label: "待处理告警", value: "0" }
            ]}
          />
        )
      }
    ],
    props: [
      { prop: "caption", description: "指标名称", type: "string", defaultVal: "-" },
      { prop: "value", description: "主指标的值", type: "string | number", defaultVal: "-" },
      { prop: "verdict", description: "一句话结论", type: "string", defaultVal: "-" },
      { prop: "verdictTone", description: "结论的颜色", type: '"alert" | "neutral"', defaultVal: '"alert"' },
      { prop: "summary", description: "补充说明", type: "ReactNode", defaultVal: "-" },
      { prop: "specs", description: "右侧的辅助指标", type: "readonly KouSpecItem[]", defaultVal: "-" }
    ],
    tokens: ["--ink-1", "--ink-2", "--mark-alert", "--rule"]
  }
];
