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
        brandName="SlopWard"
        brandSubtitle="扣 · 皇 · 工"
        items={[
          { id: "posture", label: "质量态势", icon: <Compass size={15} />, badge: 23 },
          { id: "arch", label: "架构测绘", icon: <Layers size={15} />, badge: 27 }
        ]}
        activeId={active}
        onSelect={setActive}
        workspaces={[
          { id: "back", name: "core-backend", score: 12 },
          { id: "ui", name: "kou-ui", score: 100 }
        ]}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((c) => !c)}
        userInitial="扣"
        userLabel="扣子 · ADMIN"
      />
      <div className="flex-1 kou-viewport p-6 flex flex-col justify-between">
        <div className="text-xs font-mono" style={{ color: "var(--ink-2)" }}>
          当前选中导航：{active}（点击侧栏右上角按钮可体验 236px ↔ 62px 极窄折叠态）
        </div>
        <div className="text-xs" style={{ color: "var(--ink-3)" }}>
          Inset Viewport Sheet (margin: var(--vp-margin), radius: var(--vp-sheet-radius))
        </div>
      </div>
    </div>
  );
}

export const CORE_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "button",
    category: "通用 General",
    name: "按钮",
    enName: "KouButton",
    summary: "严格执行「全视图唯一实心主印记」戒律的操作触发器，内置墨线退避层级与快捷键角标。",
    importStatement: 'import { KouButton } from "@kou-ui/react";',
    whenToUse: [
      "primary（唯一主印记）：每个页面或弹窗顶栏仅放 1 个，承载核心提交或签发动作。",
      "secondary（细墨线次级）：用于筛选、扫描、导出等常规并列操作，绝不抢夺主色视线。",
      "ghost / link：用于工具栏收起、表格行内低干扰操作与源码修复指令跳转。"
    ],
    demos: [
      {
        id: "btn-hierarchy",
        title: "四级克制层级与快捷键角标",
        description: "仅 primary 填充 --accent，其余依靠 1px 墨线（--rule-strong）与透明度表达主次。",
        tsxCode: `<div className="flex flex-wrap items-center gap-3">
  <KouButton variant="primary" icon={<Send size={13} />} shortcut="⌘E">
    签发审计简报
  </KouButton>
  <KouButton variant="secondary" icon={<Download size={13} />} shortcut="S">
    导出台账
  </KouButton>
  <KouButton variant="ghost">静默操作</KouButton>
  <KouButton variant="link">复制修复指令</KouButton>
</div>`,
        cssCode: `<button class="kou-btn-primary px-3.5 py-1.5 text-xs">签发审计简报</button>
<button class="kou-btn-secondary px-3.5 py-1.5 text-xs">导出台账</button>
<button class="kou-btn-ghost px-3.5 py-1.5 text-xs">静默操作</button>`,
        render: () => (
          <div className="flex flex-wrap items-center gap-3">
            <KouButton variant="primary" icon={<Send size={13} />} shortcut="⌘E">
              签发审计简报
            </KouButton>
            <KouButton variant="secondary" icon={<Download size={13} />} shortcut="S">
              导出台账
            </KouButton>
            <KouButton variant="ghost">静默操作</KouButton>
            <KouButton variant="link">复制修复指令</KouButton>
            <KouButton variant="secondary" size="sm" disabled>
              禁用态
            </KouButton>
          </div>
        )
      }
    ],
    props: [
      { prop: "variant", description: "按钮视觉退避层级", type: '"primary" | "secondary" | "ghost" | "link"', defaultVal: '"secondary"' },
      { prop: "size", description: "按钮紧凑度尺寸", type: '"sm" | "md"', defaultVal: '"md"' },
      { prop: "icon", description: "前置 1.5px 线性图标节点", type: "ReactNode", defaultVal: "-" },
      { prop: "shortcut", description: "右侧等宽快捷键提示文本", type: "string", defaultVal: "-" },
      { prop: "disabled", description: "是否禁用交互", type: "boolean", defaultVal: "false" }
    ],
    tokens: ["--accent", "--accent-fg", "--rule-strong", "--vp-hover", "--ctrl-radius"]
  },
  {
    id: "chip",
    category: "通用 General",
    name: "墨线印签与键帽",
    enName: "KouChip / KouKbd",
    summary: "取代五颜六色药丸胶囊的 1px 细墨线标签与物理键帽标识，仅在高危阻断时点缀 5px 朱砂印点。",
    importStatement: 'import { KouChip, KouKbd } from "@kou-ui/react";',
    whenToUse: [
      "在表格、工单队列或页头标注状态、分数、版本或键盘快捷键。",
      "当风险等级达到阻断阈值时开启 alertDot，以一枚极克制的朱砂圆点警示，避免整行红绿底色污染。"
    ],
    demos: [
      {
        id: "chip-basic",
        title: "墨线印签、朱砂印点与快捷键键帽",
        description: "搭配 mono 属性自动启用 tabular-nums 等宽数字对齐。",
        tsxCode: `<div className="flex flex-wrap items-center gap-3">
  <KouChip mono alertDot>P0 阻断 · 12分</KouChip>
  <KouChip mono>准入基线 · 80分</KouChip>
  <KouChip>MIT License</KouChip>
  <KouKbd>⌘K</KouKbd>
  <KouKbd>ESC</KouKbd>
</div>`,
        cssCode: `<span class="kou-chip px-2 py-0.5 text-xs font-mono kou-tabular">准入基线 · 80分</span>`,
        render: () => (
          <div className="flex flex-wrap items-center gap-3">
            <KouChip mono alertDot>
              P0 阻断 · 12分
            </KouChip>
            <KouChip mono>准入基线 · 80分</KouChip>
            <KouChip>MIT License</KouChip>
            <KouKbd>⌘K</KouKbd>
            <KouKbd>ESC</KouKbd>
          </div>
        )
      }
    ],
    props: [
      { prop: "alertDot", description: "是否前置 5px 朱砂告警印点", type: "boolean", defaultVal: "false" },
      { prop: "mono", description: "是否启用等宽字体与 tabular-nums 数值校准", type: "boolean", defaultVal: "false" },
      { prop: "tone (KouKbd)", description: "键帽所处背景极性", type: '"viewport" | "sidebar" | "onPrimary"', defaultVal: '"viewport"' }
    ],
    tokens: ["--rule-strong", "--ink-2", "--mark-alert", "--chip-radius"]
  },
  {
    id: "brand-mark",
    category: "通用 General",
    name: "八角榫卯徽标",
    enName: "KouBrandMark",
    summary: "kou_UI 官方几何徽标：外框取京都皇印八角轮廓，内芯取精密榫卯锁扣（「扣」）字骨线。",
    importStatement: 'import { KouBrandMark } from "@kou-ui/react";',
    whenToUse: ["用于侧边栏品牌头、登录页印章、开源文档页眉与页脚标识，继承父级 currentColor。"],
    demos: [
      {
        id: "brand-sizes",
        title: "多尺寸自适应笔画",
        description: "纯矢量 currentColor 渲染，在京漆黑底与奉书白底上均保持清晰锐利。",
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
      { prop: "size", description: "SVG 宽高像素尺寸", type: "number", defaultVal: "15" }
    ],
    tokens: ["--sh-fg", "--accent"]
  },
  {
    id: "app-shell",
    category: "布局与壳层 Layout",
    name: "黑漆悬浮应用壳层",
    enName: "KouAppShell / KouSidebar",
    summary: "外层深漆托盘 + 内嵌圆角奉书白纸视口 + 可折叠 62px 极窄图标栏的企业级标准骨架。",
    importStatement: 'import { KouAppShell, KouSidebar } from "@kou-ui/react";',
    whenToUse: [
      "作为所有中后台系统、研发治理平台、ERP 台账的最外层根骨架。",
      "自带 ⌘K 凹槽检索框、左侧 2px 激活印记竖标、子空间单色微环与底部实名身份舱。"
    ],
    demos: [
      {
        id: "shell-live",
        title: "可交互折叠黑漆侧栏与内嵌视口",
        description: "点击侧边栏右上角分栏图标测试折叠模式，点击导航项测试左侧 2px 朱印竖标。",
        tsxCode: `<KouAppShell
  sidebar={{
    brandName: "SlopWard",
    brandSubtitle: "扣 · 皇 · 工",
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
      { prop: "sidebar", description: "侧边栏品牌、导航项、子空间与底部用户配置对象", type: "Omit<KouSidebarProps, 'collapsed'>", defaultVal: "-" },
      { prop: "defaultCollapsed", description: "初始是否折叠为 62px 极窄图标栏", type: "boolean", defaultVal: "false" },
      { prop: "onOpenCommand", description: "点击侧栏 ⌘K 检索凹槽时的回调", type: "() => void", defaultVal: "-" }
    ],
    tokens: ["--sh-bg", "--sh-fg", "--sh-active", "--sh-indicator", "--vp-bg", "--vp-margin", "--vp-shadow"]
  },
  {
    id: "viewport-header",
    category: "布局与壳层 Layout",
    name: "视口克制顶栏",
    enName: "KouViewportHeader",
    summary: "内置面包屑层级与动作槽位约束的视口页眉——API 层面限制最多传入 1 个 primaryAction。",
    importStatement: 'import { KouViewportHeader } from "@kou-ui/react";',
    whenToUse: ["置于 KouAppShell 主视口顶部，从类型签名上阻止开发者在顶栏塞入多个彩色实心按钮。"],
    demos: [
      {
        id: "header-demo",
        title: "单主色动作约束顶栏",
        description: "secondaryActions 自动渲染为细墨线按钮，仅 primaryAction 着唯一主印记色。",
        tsxCode: `<KouViewportHeader
  category="研发质量台账"
  title="三端全量体检"
  meta="CLI 实名同步"
  secondaryActions={[{ label: "双模扫描", shortcut: "S", onClick: () => {} }]}
  primaryAction={{ label: "签发审计简报", shortcut: "⌘E", onClick: () => {} }}
/>`,
        render: () => (
          <div style={{ border: "1px solid var(--rule-strong)", borderRadius: "var(--panel-radius)" }}>
            <KouViewportHeader
              category="研发质量台账"
              title="三端全量体检"
              meta="CLI 实名同步"
              secondaryActions={[{ label: "双模扫描", shortcut: "S", onClick: () => {} }]}
              primaryAction={{ label: "签发审计简报", shortcut: "⌘E", onClick: () => {} }}
            />
          </div>
        )
      }
    ],
    props: [
      { prop: "category", description: "前置一级分类名称", type: "string", defaultVal: "-" },
      { prop: "title", description: "当前视图主标题", type: "string", defaultVal: "-" },
      { prop: "meta", description: "右侧等宽辅助状态后缀", type: "string", defaultVal: "-" },
      { prop: "secondaryActions", description: "次级墨线操作按钮数组", type: "readonly KouHeaderAction[]", defaultVal: "[]" },
      { prop: "primaryAction", description: "全顶栏唯一实心主印记动作（单个对象，非数组）", type: "KouHeaderAction", defaultVal: "-" }
    ],
    tokens: ["--rule", "--ink-1", "--ink-2", "--accent"]
  },
  {
    id: "focal-metric",
    category: "布局与壳层 Layout",
    name: "非对称主态势锚点",
    enName: "KouFocalMetric",
    summary: "终结「顶部四等分 KPI 卡片套娃」的标志性布局组件：左 56px 主态势读数 + 右仪器铭牌规格列。",
    importStatement: 'import { KouFocalMetric } from "@kou-ui/react";',
    whenToUse: ["用于任何数据看板、运营大盘、质量体检页的首屏第一层，3 秒内交代最核心结论。"],
    demos: [
      {
        id: "focal-demo",
        title: "56px 主读数与右侧 1px 校准规格列",
        description: "左七右五黄金非对称栅格，无任何多余外框束缚。",
        tsxCode: `<KouFocalMetric
  caption="当前综合健康分（满分 100 · 上线准入线 80）"
  value={23}
  verdict="高危阻断 · 较上月下滑 12 分"
  summary="三端代码总量达 62.4 万行，建议优先消减循环查库与静默吞错。"
  specs={[
    { label: "10x 架构测绘得分", value: "27 / 100", note: "7 套中间件" },
    { label: "≥ 500 行超大文件", value: "202 个", note: "最高 7,906 行" }
  ]}
/>`,
        render: () => (
          <KouFocalMetric
            caption="当前综合健康分（满分 100 · 上线准入线 80）"
            value={23}
            verdict="高危阻断 · 较上月下滑 12 分"
            summary="三端代码总量达 62.4 万行，建议优先消减循环查库与静默吞错。"
            specs={[
              { label: "10x 架构测绘得分", value: "27 / 100", note: "7 套中间件" },
              { label: "≥ 500 行超大文件", value: "202 个", note: "最高 7,906 行" },
              { label: "数据库慢查隐患", value: "101 处", note: "含 N+1 循环" }
            ]}
          />
        )
      }
    ],
    props: [
      { prop: "caption", description: "主读数上方指标说明", type: "string", defaultVal: "-" },
      { prop: "value", description: "56px 等宽主读数", type: "string | number", defaultVal: "-" },
      { prop: "verdict", description: "主读数右侧定性判断短句", type: "string", defaultVal: "-" },
      { prop: "verdictTone", description: "定性短句色调", type: '"alert" | "neutral"', defaultVal: '"alert"' },
      { prop: "summary", description: "一句话直白总结段落", type: "ReactNode", defaultVal: "-" },
      { prop: "specs", description: "右侧仪器规格键值对列表", type: "readonly KouSpecItem[]", defaultVal: "-" }
    ],
    tokens: ["--ink-1", "--ink-2", "--mark-alert", "--rule"]
  }
];
