import { useState } from "react";
import {
  KouAlert,
  KouAvatar,
  KouBarChart,
  KouButton,
  KouCard,
  KouCollapse,
  KouDescriptions,
  KouDonutChart,
  KouDropdown,
  KouGauge,
  KouLineChart,
  KouMenu,
  KouModal,
  KouProgress,
  KouRadarChart,
  KouRadioGroup,
  KouRate,
  KouResult,
  KouSlider,
  KouTimeline,
  KouUpload
} from "@kou-ui/react";
import type { ComponentDocSpec, ComponentPropRow } from "./component-doc-types.js";

const QUARTERS = ["一季度", "二季度", "三季度", "四季度"];
const NOW = { name: "今年", values: [420, 510, 640, 730] };
const BEFORE = { name: "去年", values: [380, 430, 520, 610] };

const row = (prop: string, description: string, type: string, defaultVal = "-"): ComponentPropRow => ({
  prop,
  description,
  type,
  defaultVal
});

function OverlayDemo() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState("还没有选择");
  return (
    <div className="flex flex-wrap items-center gap-3 text-[13px]">
      <KouButton onClick={() => setOpen(true)}>打开弹窗</KouButton>
      <KouDropdown
        label="更多操作"
        align="left"
        triggerClassName="kou-btn-secondary px-4 py-1.5 text-[13px] leading-5 font-medium"
        trigger="更多操作"
        items={[
          { id: "copy", label: "复制", onSelect: () => setPicked("选择了复制") },
          { id: "delete", label: "删除", danger: true, onSelect: () => setPicked("选择了删除") }
        ]}
      />
      {picked}
      <KouModal
        open={open}
        onClose={() => setOpen(false)}
        title="确认提交？"
        footer={
          <KouButton variant="primary" onClick={() => setOpen(false)}>
            提交
          </KouButton>
        }
      >
        提交后会通知负责人。
      </KouModal>
    </div>
  );
}

function ChoiceDemo() {
  const [scope, setScope] = useState<"all" | "team">("all");
  const [value, setValue] = useState(40);
  const [rate, setRate] = useState(3);
  const [files, setFiles] = useState<readonly string[]>([]);
  return (
    <div className="max-w-xl space-y-6 text-[13px]">
      <KouRadioGroup
        label="谁能看到"
        value={scope}
        onChange={setScope}
        options={[
          { value: "all", label: "所有人" },
          { value: "team", label: "团队成员" }
        ]}
      />
      <KouSlider label="权重" value={value} onChange={setValue} />
      <KouRate label="优先级" value={rate} onChange={setRate} />
      <KouUpload hint="只显示文件名，不会上传" onFiles={(list) => setFiles(list.map((file) => file.name))} />
      {files.join("、")}
    </div>
  );
}

function MenuDemo() {
  const [active, setActive] = useState("table");
  return (
    <div className="kou-shell w-56 p-2.5" style={{ borderRadius: "var(--panel-radius)" }}>
      <KouMenu
        label="示例菜单"
        activeId={active}
        onSelect={setActive}
        items={[
          { id: "home", label: "首页" },
          {
            id: "list",
            label: "列表",
            children: [
              { id: "table", label: "表格" },
              { id: "card", label: "卡片" }
            ]
          }
        ]}
      />
    </div>
  );
}

export const DISPLAY_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "menu",
    category: "录入与导航",
    name: "多级菜单",
    enName: "KouMenu",
    summary: "可以展开的侧边栏菜单，也能收成一列图标。",
    importStatement: 'import { KouMenu } from "@kou-ui/react";',
    whenToUse: ["页面较多，需要分组。"],
    demos: [
      {
        id: "menu-demo",
        title: "两级菜单",
        description: "当前页面所在的分组会自动展开。",
        tsxCode: `<KouMenu label="主菜单" items={items} activeId={active} onSelect={setActive} />`,
        render: () => <MenuDemo />
      }
    ],
    props: [
      row("items", "菜单项，children 是下一级", "readonly KouMenuItem[]"),
      row("activeId", "当前项", "string"),
      row("onSelect", "点击后调用", "(id: string) => void"),
      row("collapsed", "只显示图标", "boolean", "false")
    ],
    tokens: ["--sh-fg", "--sh-muted", "--sh-hover", "--sh-active", "--sh-indicator"]
  },
  {
    id: "choice",
    category: "录入与导航",
    name: "单选、滑块、评分与上传",
    enName: "KouRadioGroup",
    summary: "补充表单里的其他录入方式。",
    importStatement: 'import { KouRadioGroup, KouRate, KouSlider, KouUpload } from "@kou-ui/react";',
    whenToUse: ["选项少于 5 个时用单选，更多时用下拉框。", "只需要大概数值时用滑块。"],
    demos: [
      {
        id: "choice-demo",
        title: "四种录入",
        description: "上传框支持拖放。",
        tsxCode: `<KouRadioGroup label="谁能看到" value={scope} onChange={setScope} options={options} />
<KouSlider label="权重" value={value} onChange={setValue} />
<KouRate label="优先级" value={rate} onChange={setRate} />
<KouUpload onFiles={(files) => upload(files)} />`,
        render: () => <ChoiceDemo />
      }
    ],
    props: [
      row("KouRadioGroup.options", "选项", "readonly KouRadioOption<T>[]"),
      row("KouSlider.value", "当前数值", "number"),
      row("KouRate.max", "最高分", "number", "5"),
      row("KouUpload.onFiles", "选择或拖入文件后调用", "(files: readonly File[]) => void")
    ],
    tokens: ["--accent", "--rule-strong", "--vp-well"]
  },
  {
    id: "overlay",
    category: "布局",
    name: "弹窗与下拉菜单",
    enName: "KouModal",
    summary: "弹窗用来确认或填短表单，下拉菜单收起次要操作。",
    importStatement: 'import { KouDropdown, KouModal } from "@kou-ui/react";',
    whenToUse: ["需要用户先处理再继续时用弹窗。", "查看详情时用抽屉。"],
    demos: [
      {
        id: "overlay-demo",
        title: "弹窗与下拉菜单",
        description: "都可以按 Esc 关闭。",
        tsxCode: `<KouModal open={open} onClose={close} title="确认提交？" footer={<KouButton variant="primary">提交</KouButton>}>
  提交后会通知负责人。
</KouModal>
<KouDropdown label="更多操作" trigger="更多操作" items={items} />`,
        render: () => <OverlayDemo />
      }
    ],
    props: [
      row("KouModal.open", "是否打开", "boolean"),
      row("KouModal.onClose", "关闭时调用", "() => void"),
      row("KouDropdown.items", "菜单项", "readonly KouDropdownItem[]"),
      row("KouDropdown.align", "对齐触发按钮的哪一边", '"left" | "right"', '"right"')
    ],
    tokens: ["--vp-bg", "--rule", "--panel-radius"]
  },
  {
    id: "card",
    category: "布局",
    name: "卡片",
    enName: "KouCard",
    summary: "带标题、操作和页脚的内容区块。",
    importStatement: 'import { KouAvatar, KouCard, KouDescriptions } from "@kou-ui/react";',
    whenToUse: ["同一页有几块互不相关的内容。", "不要在卡片里再放卡片。"],
    demos: [
      {
        id: "card-demo",
        title: "卡片与详情列表",
        description: "默认只有顶部一条线。需要边框时用 variant=\"boxed\"。",
        tsxCode: `<KouCard title="申请信息" extra={<KouButton size="sm">编辑</KouButton>}>
  <KouDescriptions items={[{ label: "申请人", value: "林岚" }]} />
</KouCard>`,
        render: () => (
          <KouCard title="申请信息" extra={<KouAvatar name="林岚" size={24} />}>
            <KouDescriptions
              items={[
                { label: "申请人", value: "林岚" },
                { label: "部门", value: "体验设计组" },
                { label: "日期", value: "2026-12-18" }
              ]}
            />
          </KouCard>
        )
      }
    ],
    props: [
      row("KouCard.title", "标题", "ReactNode"),
      row("KouCard.extra", "标题右侧的内容", "ReactNode"),
      row("KouCard.footer", "页脚", "ReactNode"),
      row("KouCard.variant", "细线分区或带边框", "'section' | 'boxed'", "section"),
      row("KouCard.padded", "带边框时是否留内边距", "boolean", "true"),
      row("KouDescriptions.columns", "列数", "1 | 2 | 3", "3")
    ],
    tokens: ["--vp-bg", "--rule", "--panel-radius"]
  },
  {
    id: "charts",
    category: "数据展示",
    name: "图表",
    enName: "KouLineChart",
    summary: "折线、柱状、环形、雷达和仪表图，默认只用主题色的深浅。",
    importStatement:
      'import { KouBarChart, KouDonutChart, KouGauge, KouLineChart, KouRadarChart, KouSparkline } from "@kou-ui/react";',
    whenToUse: ["比较或有先后顺序的数据，用默认配色。", '几组互不相关的数据，用 palette="series"，最多 5 组。'],
    demos: [
      {
        id: "charts-line",
        title: "折线图与柱状图",
        description: "鼠标移到图上可以看数值。",
        tsxCode: `<KouLineChart title="季度对比" labels={quarters} series={[thisYear, lastYear]} />
<KouBarChart title="季度对比" labels={quarters} series={[thisYear, lastYear]} />`,
        render: () => (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <KouLineChart title="今年与去年的季度对比" labels={QUARTERS} series={[NOW, BEFORE]} height={220} />
            <KouBarChart title="今年与去年的季度对比" labels={QUARTERS} series={[NOW, BEFORE]} height={220} />
          </div>
        )
      },
      {
        id: "charts-share",
        title: "环形、雷达与仪表",
        description: "环形图最多放 5 项，其余合并成“其他”。",
        tsxCode: `<KouDonutChart title="设备占比" data={[{ label: "手机", value: 62 }]} />
<KouRadarChart title="评分" labels={labels} series={series} />
<KouGauge label="完成度" value={68} />`,
        render: () => (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-center">
            <KouDonutChart title="设备占比" data={[{ label: "手机", value: 62 }, { label: "电脑", value: 30 }, { label: "平板", value: 8 }]} />
            <KouRadarChart title="五项评分" labels={["速度", "质量", "文档", "支持", "易用"]} series={[{ name: "本季", values: [90, 70, 60, 84, 75] }]} />
            <KouGauge label="完成度" value={68} />
          </div>
        )
      }
    ],
    props: [
      row("title", "给读屏软件的说明", "string"),
      row("labels", "横轴标签", "readonly string[]"),
      row("series", "数据，每组有 name 和 values", "readonly KouPlotSeries[]"),
      row("palette", "主题色深浅，或五种不同颜色", '"shades" | "series"', '"shades"'),
      row("height", "高度", "number", "280"),
      row("KouBarChart.stacked", "堆叠显示", "boolean", "false"),
      row("KouLineChart.area", "填充线下区域", "boolean", "false")
    ],
    tokens: ["--h5", "--h3", "--h2", "--s1", "--s2", "--s3", "--s4", "--s5"]
  },
  {
    id: "feedback",
    category: "数据展示",
    name: "进度、提醒与结果",
    enName: "KouAlert",
    summary: "告诉用户现在怎样、发生了什么。",
    importStatement:
      'import { KouAlert, KouCollapse, KouProgress, KouResult, KouTimeline } from "@kou-ui/react";',
    whenToUse: ["需要一直显示的信息用提醒条。", "一个流程结束后用结果页。"],
    demos: [
      {
        id: "feedback-demo",
        title: "提醒、进度与时间线",
        description: "只有出错才用红色。",
        tsxCode: `<KouAlert title="有新版本可用" />
<KouAlert tone="error" title="保存失败" />
<KouProgress label="进度" value={64} />
<KouTimeline items={[{ title: "申请通过", time: "16:02" }]} />
<KouCollapse items={[{ id: "a", title: "问题", content: "回答" }]} />`,
        render: () => (
          <div className="space-y-5">
            <KouAlert title="有新版本可用" />
            <KouAlert tone="error" title="保存失败">请检查网络后重试。</KouAlert>
            <KouProgress label="进度" value={64} />
            <KouTimeline items={[{ title: "申请通过", time: "16:02" }, { title: "提交申请", time: "10:24" }]} />
            <KouCollapse items={[{ id: "a", title: "多久能处理完？", content: "通常一个工作日。" }]} />
          </div>
        )
      },
      {
        id: "result-demo",
        title: "结果页",
        description: "还支持 error 和 403、404、500。",
        tsxCode: `<KouResult status="success" title="提交成功" text="通常一个工作日内处理完。" />`,
        render: () => <KouResult status="success" title="提交成功" text="通常一个工作日内处理完。" />
      }
    ],
    props: [
      row("KouAlert.tone", "普通或错误", '"info" | "error"', '"info"'),
      row("KouAlert.onClose", "设置后显示关闭按钮", "() => void"),
      row("KouProgress.value", "0 到 100", "number"),
      row("KouResult.status", "结果类型", '"success" | "error" | "403" | "404" | "500"'),
      row("KouTimeline.items", "时间线内容", "readonly KouTimelineItem[]")
    ],
    tokens: ["--accent", "--accent-soft", "--mark-alert", "--rule"]
  }
];
