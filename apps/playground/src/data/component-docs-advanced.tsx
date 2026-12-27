import { useState } from "react";
import { Search } from "lucide-react";
import {
  KouButton,
  KouChip,
  KouCommandDialog,
  KouDataTable,
  KouForensicsSplit,
  KouInput,
  KouKbd,
  KouMonochromeHeatmap,
  KouProgressRing,
  KouSegmented,
  KouThemeStudio,
  KouTrendChart
} from "@kou-ui/react";
import {
  DEMO_FORENSICS_ITEMS,
  DEMO_HEATMAP_ROWS,
  DEMO_TABLE_ROWS,
  DEMO_TREND_POINTS,
  type RepoLedgerRow
} from "../demo-data.js";
import type { ComponentDocSpec } from "./component-doc-types.js";

function InputAndSegmentedDemo() {
  const [val, setVal] = useState("");
  const [mode, setMode] = useState<"fast" | "deep">("fast");
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <KouInput
        value={val}
        onChange={(e) => setVal(e.target.value)}
        leadingIcon={<Search size={13} />}
        trailingSlot={<KouKbd>/</KouKbd>}
        placeholder="输入仓库名或规则编号..."
        className="w-full sm:w-72"
      />
      <KouSegmented
        value={mode}
        onChange={setMode}
        options={[
          { value: "fast", label: "1s 极速扫描" },
          { value: "deep", label: "AI 深度审计" }
        ]}
      />
    </div>
  );
}

function CommandModalDemo() {
  const [open, setOpen] = useState(false);
  const [lastPicked, setLastPicked] = useState("尚未触发");
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs">
      <KouButton variant="primary" shortcut="⌘K" onClick={() => setOpen(true)}>
        唤起指令面板演示
      </KouButton>
      <span className="font-mono" style={{ color: "var(--ink-2)" }}>
        最近执行：{lastPicked}
      </span>
      <KouCommandDialog
        open={open}
        onOpenChange={setOpen}
        items={[
          { id: "1", group: "扫描", label: "执行全仓 AI 泔水快速体检", shortcut: "S", onSelect: () => setLastPicked("执行全仓体检") },
          { id: "2", group: "导出", label: "签发 PDF 部门审计简报", shortcut: "⌘E", onSelect: () => setLastPicked("签发审计简报") }
        ]}
      />
    </div>
  );
}

export const ADVANCED_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "input",
    category: "录入与导航 Entry & Nav",
    name: "墨线输入框",
    enName: "KouInput",
    summary: "无廉价霓虹发光环的 1px 墨线文本检索框，聚焦时边框自然收紧为一阶深墨色。",
    importStatement: 'import { KouInput } from "@kou-ui/react";',
    whenToUse: ["用于表格过滤、全局检索、Token 录入与表单字段输入。"],
    demos: [
      {
        id: "input-seg-demo",
        title: "前置图标、后置键帽与分段联动",
        description: "聚焦态通过 border-color: var(--ink-1) 表达精准确定性。",
        tsxCode: `<KouInput
  leadingIcon={<Search size={13} />}
  trailingSlot={<KouKbd>/</KouKbd>}
  placeholder="输入仓库名或规则编号..."
/>`,
        cssCode: `<input class="kou-input px-2.5 py-1.5 text-xs" placeholder="输入关键字..." />`,
        render: () => <InputAndSegmentedDemo />
      }
    ],
    props: [
      { prop: "leadingIcon", description: "左侧内嵌图标节点", type: "ReactNode", defaultVal: "-" },
      { prop: "trailingSlot", description: "右侧快捷键或清除插槽", type: "ReactNode", defaultVal: "-" },
      { prop: "...InputHTMLAttributes", description: "完整继承原生 input 属性", type: "InputHTMLAttributes", defaultVal: "-" }
    ],
    tokens: ["--rule-strong", "--ink-1", "--ink-3", "--ctrl-radius"]
  },
  {
    id: "segmented",
    category: "录入与导航 Entry & Nav",
    name: "分段控制器",
    enName: "KouSegmented",
    summary: "内凹槽面（--vp-well）上的精密多态切换开关，泛型强类型约束选项值。",
    importStatement: 'import { KouSegmented } from "@kou-ui/react";',
    whenToUse: ["用于 2~4 个互斥视图模式、时间粒度或密度档位之间的即时切换。"],
    demos: [
      {
        id: "seg-only",
        title: "强类型分段切换",
        description: "激活项浮起为 --vp-bg 纸面色，无刺眼彩色底。",
        tsxCode: `<KouSegmented
  value={mode}
  onChange={setMode}
  options={[
    { value: "fast", label: "1s 极速扫描" },
    { value: "deep", label: "AI 深度审计" }
  ]}
/>`,
        render: () => <InputAndSegmentedDemo />
      }
    ],
    props: [
      { prop: "options", description: "分段项数组 { value, label }", type: "readonly KouSegmentOption<T>[]", defaultVal: "-" },
      { prop: "value", description: "当前选中值", type: "T", defaultVal: "-" },
      { prop: "onChange", description: "切换回调", type: "(next: T) => void", defaultVal: "-" }
    ],
    tokens: ["--vp-well", "--vp-bg", "--rule-strong", "--ctrl-radius", "--chip-radius"]
  },
  {
    id: "command-dialog",
    category: "录入与导航 Entry & Nav",
    name: "⌘K 全局指令面板",
    enName: "KouCommandDialog",
    summary: "监听全局 ⌘K / Ctrl+K 的键盘优先指令中心，支持实时检索过滤与上下方向键回车执行。",
    importStatement: 'import { KouCommandDialog } from "@kou-ui/react";',
    whenToUse: ["为大型多模块系统提供零鼠标秒跳路由、切换主题与触发高频运维动作的统一入口。"],
    demos: [
      {
        id: "cmd-demo",
        title: "实时键盘过滤指令舱",
        description: "点击按钮或直接按键盘 ⌘K 体验上下键导航与 ESC 关闭。",
        tsxCode: `<KouCommandDialog
  open={open}
  onOpenChange={setOpen}
  items={[
    { id: "scan", group: "扫描", label: "执行全仓体检", shortcut: "S", onSelect: runScan }
  ]}
/>`,
        render: () => <CommandModalDemo />
      }
    ],
    props: [
      { prop: "open", description: "弹窗显隐受控状态", type: "boolean", defaultVal: "false" },
      { prop: "onOpenChange", description: "显隐变更回调（含全局 ⌘K 与 ESC 触发）", type: "(open: boolean) => void", defaultVal: "-" },
      { prop: "items", description: "可检索分组指令列表", type: "readonly KouCommandItem[]", defaultVal: "-" }
    ],
    tokens: ["--vp-bg", "--vp-well", "--rule-strong", "--panel-radius"]
  },
  {
    id: "progress-ring",
    category: "数据与图表 Data & Viz",
    name: "精密微环表盘",
    enName: "KouProgressRing",
    summary: "13px~24px 纯矢量圆形进度刻度环：达标时着主墨色，跌破警戒阈值时自动切换朱砂印色。",
    importStatement: 'import { KouProgressRing } from "@kou-ui/react";',
    whenToUse: ["嵌入侧栏子仓列表、Linear 风格任务行首或表格评分列，替代占空间的进度长条。"],
    demos: [
      {
        id: "ring-demo",
        title: "阈值自动告警与多尺寸表盘",
        description: "默认低于 35 分自动切换 --mark-alert 朱砂描边。",
        tsxCode: `<div className="flex items-center gap-6 font-mono text-xs">
  <span><KouProgressRing value={12} size={18} /> 12分 (阻断)</span>
  <span><KouProgressRing value={64} size={18} /> 64分 (常规)</span>
  <span><KouProgressRing value={100} size={18} /> 100分 (满分)</span>
</div>`,
        render: () => (
          <div className="flex flex-wrap items-center gap-6 font-mono text-xs">
            <span className="inline-flex items-center gap-2">
              <KouProgressRing value={12} size={18} /> 12分（自动朱砂告警）
            </span>
            <span className="inline-flex items-center gap-2">
              <KouProgressRing value={64} size={18} /> 64分（一阶主墨）
            </span>
            <span className="inline-flex items-center gap-2">
              <KouProgressRing value={100} size={18} /> 100分（闭合满环）
            </span>
          </div>
        )
      }
    ],
    props: [
      { prop: "value", description: "0~100 百分比数值", type: "number", defaultVal: "-" },
      { prop: "size", description: "SVG 直径像素", type: "number", defaultVal: "15" },
      { prop: "alertThreshold", description: "触发朱砂告警色的阈值下限", type: "number", defaultVal: "35" },
      { prop: "tone", description: "适配画布或深色侧栏轨道", type: '"viewport" | "sidebar"', defaultVal: '"viewport"' }
    ],
    tokens: ["--ink-1", "--mark-alert", "--rule-strong", "--sh-fg"]
  },
  {
    id: "data-table",
    category: "数据与图表 Data & Viz",
    name: "无竖框精密数据台账",
    enName: "KouDataTable",
    summary: "剔除一切杂乱竖向网格线的企业级泛型数据表，右对齐与 mono 列自动开启 tabular-nums。",
    importStatement: 'import { KouDataTable } from "@kou-ui/react";',
    whenToUse: ["展示仓库台账、API 参数字典、审计日志或财务明细。"],
    demos: [
      {
        id: "table-demo",
        title: "等宽右对齐工程台账",
        description: "表头采用 1px --rule-strong，数据行采用极细 --rule 分隔。",
        tsxCode: `<KouDataTable
  columns={columns}
  rows={rows}
  getRowKey={(r) => r.repo}
/>`,
        render: () => (
          <KouDataTable<RepoLedgerRow>
            columns={[
              { key: "repo", header: "仓库", mono: true, render: (r) => <span className="font-semibold">{r.repo}</span> },
              { key: "stack", header: "技术栈", render: (r) => r.stack },
              { key: "loc", header: "代码行数", align: "right", render: (r) => r.loc },
              {
                key: "score",
                header: "健康分",
                align: "right",
                render: (r) => <KouChip mono alertDot={r.healthScore < 35}>{r.healthScore}</KouChip>
              }
            ]}
            rows={DEMO_TABLE_ROWS}
            getRowKey={(r) => r.repo}
          />
        )
      }
    ],
    props: [
      { prop: "columns", description: "强类型列定义数组", type: "readonly KouTableColumn<Row>[]", defaultVal: "-" },
      { prop: "rows", description: "行数据数组", type: "readonly Row[]", defaultVal: "-" },
      { prop: "getRowKey", description: "提取唯一行主键函数", type: "(row: Row) => string", defaultVal: "-" },
      { prop: "selectedKey", description: "当前高亮选中行主键", type: "string", defaultVal: "-" }
    ],
    tokens: ["--rule-strong", "--rule", "--vp-hover", "--vp-well"]
  },
  {
    id: "trend-chart",
    category: "数据与图表 Data & Viz",
    name: "双序列墨韵趋势图",
    enName: "KouTrendChart",
    summary: "零第三方图表库依赖的响应式 SVG 面积折线图，内置准入基线虚线与悬停节点实时读数。",
    importStatement: 'import { KouTrendChart } from "@kou-ui/react";',
    whenToUse: ["展示多周质量演进、吞吐延迟走势或代码膨胀对比，所有坐标轴严格 ≥12px 等宽字号。"],
    demos: [
      {
        id: "trend-demo",
        title: "主印记面积线 + 墨色对比虚线",
        description: "鼠标悬停圆点可实时刷新右上角等宽读数。",
        tsxCode: `<KouTrendChart
  title="12 周代码膨胀与健康度走势"
  primaryLegend="注水膨胀率"
  secondaryLegend="健康分"
  points={points}
  thresholdValue={80}
/>`,
        render: () => (
          <KouTrendChart
            title="12 周代码膨胀与健康度走势"
            primaryLegend="注水膨胀率"
            secondaryLegend="健康分"
            points={DEMO_TREND_POINTS}
            thresholdValue={80}
          />
        )
      }
    ],
    props: [
      { prop: "title", description: "图表左上角标题", type: "string", defaultVal: "-" },
      { prop: "points", description: "时间序列数据点数组", type: "readonly KouTrendPoint[]", defaultVal: "-" },
      { prop: "thresholdValue", description: "水平参考准入虚线数值", type: "number", defaultVal: "80" },
      { prop: "maxValue", description: "Y 轴最大值", type: "number", defaultVal: "100" }
    ],
    tokens: ["--accent", "--ink-2", "--ink-3", "--rule-strong"]
  },
  {
    id: "heatmap",
    category: "数据与图表 Data & Viz",
    name: "五阶单色热力矩阵",
    enName: "KouMonochromeHeatmap",
    summary: "由当前唯一主色自动混合推导五级墨色浓度（--h1 ~ --h5）的热力分布图，彻底告别红绿彩虹热力块。",
    importStatement: 'import { KouMonochromeHeatmap } from "@kou-ui/react";',
    whenToUse: ["展示模块提交撞车密度、时段负载分布或团队活跃热力。切换顶栏任意主题观察五阶色块自动重算。"],
    demos: [
      {
        id: "heatmap-demo",
        title: "随主题自动派生的五阶单色矩阵",
        description: "悬停任意单元格可在右上角精准读取模块、周次与浓度等级。",
        tsxCode: `<KouMonochromeHeatmap
  title="模块改动撞车热力分布"
  rows={[
    { label: "order-core", levels: [2, 3, 4, 5, 5, 5] },
    { label: "kou-tokens",  levels: [1, 1, 1, 1, 1, 1] }
  ]}
/>`,
        render: () => (
          <KouMonochromeHeatmap
            title="模块改动撞车热力分布"
            rows={DEMO_HEATMAP_ROWS}
          />
        )
      }
    ],
    props: [
      { prop: "title", description: "热力图标题", type: "string", defaultVal: "-" },
      { prop: "rows", description: "行标签与 1~5 阶等级数组", type: "readonly KouHeatmapRow[]", defaultVal: "-" },
      { prop: "columnPrefix", description: "悬停读数列前缀（如 W / D）", type: "string", defaultVal: '"W"' }
    ],
    tokens: ["--h1", "--h2", "--h3", "--h4", "--h5", "--heat-radius"]
  },
  {
    id: "forensics",
    category: "高阶工作台 Patterns",
    name: "主从联动源码取证台",
    enName: "KouForensicsSplit",
    summary: "左侧 Linear 风格单色任务队列 × 右侧内凹（--vp-well）高亮源码取证器与一键复制 Agent 修复指令。",
    importStatement: 'import { KouForensicsSplit } from "@kou-ui/react";',
    whenToUse: ["用于代码审计、工单排查、日志溯源等需要“列表即上下文、零跳转看证据”的高效工程界面。"],
    demos: [
      {
        id: "forensics-demo",
        title: "点击左侧任意工单行实时切换右侧证据",
        description: "问题源码行自动标注 2px 朱砂左竖线与责任人归属。",
        tsxCode: `<KouForensicsSplit items={forensicsItems} />`,
        render: () => <KouForensicsSplit items={DEMO_FORENSICS_ITEMS} />
      }
    ],
    props: [
      { prop: "items", description: "工单与对应高亮源码片段数组", type: "readonly KouForensicsItem[]", defaultVal: "-" },
      { prop: "queueTitle", description: "左栏队列标题", type: "string", defaultVal: '"优先治理任务队列"' },
      { prop: "onCopyPrompt", description: "自定义复制修复提示词回调", type: "(item) => void", defaultVal: "-" }
    ],
    tokens: ["--vp-well", "--code-bg", "--code-fg", "--code-hl", "--mark-alert"]
  },
  {
    id: "theme-studio",
    category: "高阶工作台 Patterns",
    name: "三原色实时配盘组件",
    enName: "KouThemeStudio",
    summary: "可一行代码嵌入任意业务系统「外观设置页」的 16×10×12 色卡混搭器与 CSS Tokens 导出面板。",
    importStatement: 'import { KouThemeStudio } from "@kou-ui/react";',
    whenToUse: ["需要向租户或企业管理员开放品牌换肤能力，同时保证无论怎么配都不破坏可读性与克制感时使用。"],
    demos: [
      {
        id: "studio-demo",
        title: "嵌入式实时换肤与 CSS 导出",
        description: "在此修改任意颜色将同步改变当前整个文档站。",
        tsxCode: `<KouThemeStudio defaultExpanded={true} />`,
        render: () => <KouThemeStudio defaultExpanded={false} />
      }
    ],
    props: [
      { prop: "defaultExpanded", description: "初始是否展开完整 16×10×12 自由混搭色板", type: "boolean", defaultVal: "true" }
    ],
    tokens: ["--sh-bg", "--vp-bg", "--accent", "--panel-radius"]
  }
];
