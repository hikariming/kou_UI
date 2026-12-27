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

const STOCK_ROWS = [
  { code: "M-1001", name: "圆钢 Φ80", count: 86 },
  { code: "M-1002", name: "圆钢 Φ60", count: 214 },
  { code: "M-1003", name: "铸件毛坯", count: 312 },
  { code: "M-1004", name: "硅钢片", count: 62 },
  { code: "M-1005", name: "漆包线", count: 480 }
];

function FullTableDemo() {
  const [checked, setChecked] = useState<readonly string[]>([]);
  return (
    <div className="space-y-3 text-xs">
      <div style={{ color: "var(--ink-2)" }}>已选 {checked.length} 行</div>
      <KouDataTable
        rows={STOCK_ROWS}
        getRowKey={(r) => r.code}
        checkedKeys={checked}
        onCheckedChange={setChecked}
        pageSize={3}
        columns={[
          { key: "code", header: "编码", mono: true, sortValue: (r) => r.code, render: (r) => r.code },
          { key: "name", header: "名称", render: (r) => r.name },
          { key: "count", header: "库存", align: "right", sortValue: (r) => r.count, render: (r) => r.count }
        ]}
      />
    </div>
  );
}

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
        placeholder="搜索项目..."
        className="w-full sm:w-72"
      />
      <KouSegmented
        value={mode}
        onChange={setMode}
        options={[
          { value: "fast", label: "快速" },
          { value: "deep", label: "详细" }
        ]}
      />
    </div>
  );
}

function CommandModalDemo() {
  const [open, setOpen] = useState(false);
  const [lastPicked, setLastPicked] = useState("无");
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs">
      <KouButton variant="secondary" shortcut="⌘K" onClick={() => setOpen(true)}>
        打开面板
      </KouButton>
      <span className="font-mono" style={{ color: "var(--ink-2)" }}>
        最近执行：{lastPicked}
      </span>
      <KouCommandDialog
        open={open}
        onOpenChange={setOpen}
        items={[
          { id: "1", group: "项目", label: "新建项目", shortcut: "S", onSelect: () => setLastPicked("新建项目") },
          { id: "2", group: "导出", label: "导出 PDF", shortcut: "⌘E", onSelect: () => setLastPicked("导出 PDF") }
        ]}
      />
    </div>
  );
}

export const ADVANCED_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "input",
    category: "录入与导航",
    name: "输入框",
    enName: "KouInput",
    summary: "单行文本输入，前后可以放图标或快捷键。",
    importStatement: 'import { KouInput } from "@kou-ui/react";',
    whenToUse: ["搜索、筛选和表单输入。"],
    demos: [
      {
        id: "input-seg-demo",
        title: "带图标和快捷键",
        description: "支持所有原生 input 属性。",
        tsxCode: `<KouInput
  leadingIcon={<Search size={13} />}
  trailingSlot={<KouKbd>/</KouKbd>}
  placeholder="搜索项目..."
/>`,
        cssCode: `<input class="kou-input px-2.5 py-1.5 text-xs" placeholder="搜索..." />`,
        render: () => <InputAndSegmentedDemo />
      }
    ],
    props: [
      { prop: "leadingIcon", description: "左侧图标", type: "ReactNode", defaultVal: "-" },
      { prop: "trailingSlot", description: "右侧内容", type: "ReactNode", defaultVal: "-" },
      { prop: "...InputHTMLAttributes", description: "所有原生 input 属性", type: "InputHTMLAttributes", defaultVal: "-" }
    ],
    tokens: ["--rule-strong", "--ink-1", "--ink-3", "--ctrl-radius"]
  },
  {
    id: "segmented",
    category: "录入与导航",
    name: "分段控制器",
    enName: "KouSegmented",
    summary: "在几个互斥的选项之间切换。",
    importStatement: 'import { KouSegmented } from "@kou-ui/react";',
    whenToUse: ["选项有 2 到 4 个，而且切换后立即生效。"],
    demos: [
      {
        id: "seg-only",
        title: "切换选项",
        description: "选项的值有类型检查。",
        tsxCode: `<KouSegmented
  value={mode}
  onChange={setMode}
  options={[
    { value: "fast", label: "快速" },
    { value: "deep", label: "详细" }
  ]}
/>`,
        render: () => <InputAndSegmentedDemo />
      }
    ],
    props: [
      { prop: "options", description: "选项列表", type: "readonly KouSegmentOption<T>[]", defaultVal: "-" },
      { prop: "value", description: "当前选中值", type: "T", defaultVal: "-" },
      { prop: "onChange", description: "切换时触发", type: "(next: T) => void", defaultVal: "-" }
    ],
    tokens: ["--vp-well", "--vp-bg", "--rule-strong", "--ctrl-radius", "--chip-radius"]
  },
  {
    id: "command-dialog",
    category: "录入与导航",
    name: "命令面板",
    enName: "KouCommandDialog",
    summary: "按 ⌘K 打开，搜索并执行命令。",
    importStatement: 'import { KouCommandDialog } from "@kou-ui/react";',
    whenToUse: ["页面和操作较多，需要让用户快速跳转时。"],
    demos: [
      {
        id: "cmd-demo",
        title: "打开命令面板",
        description: "用方向键选择，回车执行，ESC 关闭。",
        tsxCode: `<KouCommandDialog
  open={open}
  onOpenChange={setOpen}
  items={[
    { id: "new", group: "项目", label: "新建项目", shortcut: "S", onSelect: createProject }
  ]}
/>`,
        render: () => <CommandModalDemo />
      }
    ],
    props: [
      { prop: "open", description: "是否打开", type: "boolean", defaultVal: "false" },
      { prop: "onOpenChange", description: "打开或关闭时触发", type: "(open: boolean) => void", defaultVal: "-" },
      { prop: "items", description: "命令列表", type: "readonly KouCommandItem[]", defaultVal: "-" }
    ],
    tokens: ["--vp-bg", "--vp-well", "--rule-strong", "--panel-radius"]
  },
  {
    id: "progress-ring",
    category: "数据展示",
    name: "进度环",
    enName: "KouProgressRing",
    summary: "小尺寸的环形进度，低于阈值时变为警示色。",
    importStatement: 'import { KouProgressRing } from "@kou-ui/react";',
    whenToUse: ["在列表或表格里显示进度，又不想占太多空间时。"],
    demos: [
      {
        id: "ring-demo",
        title: "不同进度",
        description: "默认低于 35 时变色。",
        tsxCode: `<div className="flex items-center gap-6 font-mono text-xs">
  <span><KouProgressRing value={12} size={18} /> 12%</span>
  <span><KouProgressRing value={64} size={18} /> 64%</span>
  <span><KouProgressRing value={100} size={18} /> 100%</span>
</div>`,
        render: () => (
          <div className="flex flex-wrap items-center gap-6 font-mono text-xs">
            <span className="inline-flex items-center gap-2">
              <KouProgressRing value={12} size={18} /> 12%
            </span>
            <span className="inline-flex items-center gap-2">
              <KouProgressRing value={64} size={18} /> 64%
            </span>
            <span className="inline-flex items-center gap-2">
              <KouProgressRing value={100} size={18} /> 100%
            </span>
          </div>
        )
      }
    ],
    props: [
      { prop: "value", description: "进度，0 到 100", type: "number", defaultVal: "-" },
      { prop: "size", description: "直径，单位像素", type: "number", defaultVal: "15" },
      { prop: "alertThreshold", description: "低于这个值时变为警示色", type: "number", defaultVal: "35" },
      { prop: "tone", description: "所在的背景", type: '"viewport" | "sidebar"', defaultVal: '"viewport"' }
    ],
    tokens: ["--ink-1", "--mark-alert", "--rule-strong", "--sh-fg"]
  },
  {
    id: "data-table",
    category: "数据展示",
    name: "数据表格",
    enName: "KouDataTable",
    summary: "只有横线的表格，数字自动对齐。",
    importStatement: 'import { KouDataTable } from "@kou-ui/react";',
    whenToUse: ["展示多行、多列的结构化数据。"],
    demos: [
      {
        id: "table-demo",
        title: "基础表格",
        description: "每列可以自定义内容和对齐方式。",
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
      },
      {
        id: "table-full",
        title: "排序、勾选和分页",
        description: "点表头排序。勾选会跨页保留。",
        tsxCode: `<KouDataTable
  columns={[
    { key: "code", header: "编码", sortValue: (r) => r.code, render: (r) => r.code },
    { key: "count", header: "库存", align: "right", sortValue: (r) => r.count, render: (r) => r.count }
  ]}
  rows={rows}
  getRowKey={(r) => r.code}
  checkedKeys={checked}
  onCheckedChange={setChecked}
  pageSize={3}
/>`,
        render: () => <FullTableDemo />
      }
    ],
    props: [
      { prop: "columns", description: "列定义", type: "readonly KouTableColumn<Row>[]", defaultVal: "-" },
      { prop: "rows", description: "行数据", type: "readonly Row[]", defaultVal: "-" },
      { prop: "getRowKey", description: "返回每行的唯一标识", type: "(row: Row) => string", defaultVal: "-" },
      { prop: "selectedKey", description: "选中行的标识", type: "string", defaultVal: "-" },
      { prop: "onSelectRow", description: "点击一行时调用", type: "(row: Row) => void", defaultVal: "-" },
      { prop: "checkedKeys", description: "已勾选行的标识", type: "readonly string[]", defaultVal: "-" },
      { prop: "onCheckedChange", description: "勾选变化后调用，设置后显示勾选列", type: "(keys: readonly string[]) => void", defaultVal: "-" },
      { prop: "pageSize", description: "每页行数，不设置就不分页", type: "number", defaultVal: "-" },
      { prop: "emptyText", description: "没有数据时的文字", type: "string", defaultVal: "没有数据" },
      { prop: "loading", description: "用灰色占位条代替数据", type: "boolean", defaultVal: "false" },
      { prop: "maxHeight", description: "超过这个高度就在表格里滚动，表头不动", type: "number", defaultVal: "-" }
    ],
    tokens: ["--rule-strong", "--rule", "--vp-hover", "--vp-well"]
  },
  {
    id: "trend-chart",
    category: "数据展示",
    name: "趋势图",
    enName: "KouTrendChart",
    summary: "显示一到两组数据随时间的变化。",
    importStatement: 'import { KouTrendChart } from "@kou-ui/react";',
    whenToUse: ["关心变化趋势，而不是单个数值时。"],
    demos: [
      {
        id: "trend-demo",
        title: "两组数据对比",
        description: "鼠标移到圆点上查看数值。",
        tsxCode: `<KouTrendChart
  title="近 12 周"
  primaryLegend="代码量"
  secondaryLegend="健康分"
  points={points}
  thresholdValue={80}
/>`,
        render: () => (
          <KouTrendChart
            title="近 12 周"
            primaryLegend="代码量"
            secondaryLegend="健康分"
            points={DEMO_TREND_POINTS}
            thresholdValue={80}
          />
        )
      }
    ],
    props: [
      { prop: "title", description: "标题", type: "string", defaultVal: "-" },
      { prop: "points", description: "数据点", type: "readonly KouTrendPoint[]", defaultVal: "-" },
      { prop: "thresholdValue", description: "参考线的值", type: "number", defaultVal: "80" },
      { prop: "maxValue", description: "Y 轴最大值", type: "number", defaultVal: "100" }
    ],
    tokens: ["--accent", "--ink-2", "--ink-3", "--rule-strong"]
  },
  {
    id: "heatmap",
    category: "数据展示",
    name: "热力图",
    enName: "KouMonochromeHeatmap",
    summary: "用同一颜色的深浅表示数值高低。",
    importStatement: 'import { KouMonochromeHeatmap } from "@kou-ui/react";',
    whenToUse: ["比较多个对象在不同时间的强弱。"],
    demos: [
      {
        id: "heatmap-demo",
        title: "五级深浅",
        description: "颜色跟随主题，鼠标移到格子上查看数值。",
        tsxCode: `<KouMonochromeHeatmap
  title="模块改动频率"
  caption="近 12 周"
  rows={[
    { label: "order-core", levels: [2, 3, 4, 5, 5, 5] },
    { label: "kou-tokens",  levels: [1, 1, 1, 1, 1, 1] }
  ]}
/>`,
        render: () => (
          <KouMonochromeHeatmap
            title="模块改动频率"
  caption="近 12 周"
            rows={DEMO_HEATMAP_ROWS}
          />
        )
      }
    ],
    props: [
      { prop: "title", description: "标题", type: "string", defaultVal: "-" },
      { prop: "rows", description: "每行的名称和等级（1 到 5）", type: "readonly KouHeatmapRow[]", defaultVal: "-" },
      { prop: "columnPrefix", description: "列名前缀", type: "string", defaultVal: '"W"' }
    ],
    tokens: ["--h1", "--h2", "--h3", "--h4", "--h5", "--heat-radius"]
  },
  {
    id: "forensics",
    category: "组合组件",
    name: "代码问题列表",
    enName: "KouForensicsSplit",
    summary: "左侧选问题，右侧看对应的代码。",
    importStatement: 'import { KouForensicsSplit } from "@kou-ui/react";',
    whenToUse: ["代码检查、问题排查等需要边看列表边看代码的页面。"],
    demos: [
      {
        id: "forensics-demo",
        title: "列表与代码联动",
        description: "有问题的代码行会高亮。",
        tsxCode: `<KouForensicsSplit items={forensicsItems} />`,
        render: () => <KouForensicsSplit items={DEMO_FORENSICS_ITEMS} />
      }
    ],
    props: [
      { prop: "items", description: "问题和代码片段", type: "readonly KouForensicsItem[]", defaultVal: "-" },
      { prop: "queueTitle", description: "列表标题", type: "string", defaultVal: '"优先治理任务队列"' },
      { prop: "onCopyPrompt", description: "点击复制时触发", type: "(item) => void", defaultVal: "-" }
    ],
    tokens: ["--vp-well", "--code-bg", "--code-fg", "--code-hl", "--mark-alert"]
  },
  {
    id: "theme-studio",
    category: "组合组件",
    name: "主题编辑器",
    enName: "KouThemeStudio",
    summary: "让用户自己选颜色，并导出 CSS 变量。",
    importStatement: 'import { KouThemeStudio } from "@kou-ui/react";',
    whenToUse: ["允许用户或租户自定义外观时。"],
    demos: [
      {
        id: "studio-demo",
        title: "编辑主题",
        description: "这里的修改会应用到整个网站。",
        tsxCode: `<KouThemeStudio defaultExpanded={true} />`,
        render: () => <KouThemeStudio defaultExpanded={false} />
      }
    ],
    props: [
      { prop: "defaultExpanded", description: "初始是否展开色板", type: "boolean", defaultVal: "true" }
    ],
    tokens: ["--sh-bg", "--vp-bg", "--accent", "--panel-radius"]
  }
];
