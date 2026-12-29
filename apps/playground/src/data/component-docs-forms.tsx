import { useState } from "react";
import {
  KouButton,
  KouCheckbox,
  KouDatePicker,
  KouDateRangePicker,
  KouDrawer,
  KouField,
  KouInput,
  KouPagination,
  KouProgressRing,
  KouSelect,
  KouSteps,
  KouSwitch,
  KouTabs,
  KouTextarea
} from "@kou-ui/react";
import type { ComponentDocSpec } from "./component-doc-types.js";

const WAREHOUSES = [
  { value: "east", label: "东区仓库" },
  { value: "west", label: "西区仓库" }
];

function FormDemo() {
  const [name, setName] = useState("");
  const [warehouse, setWarehouse] = useState("");
  const [note, setNote] = useState("");
  const [checked, setChecked] = useState(true);
  const [urgent, setUrgent] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const nameError = submitted && !name.trim() ? "请填写物料名称" : undefined;
  const warehouseError = submitted && !warehouse ? "请选择仓库" : undefined;

  return (
    <div className="max-w-xl space-y-5 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <KouField label="物料名称" required error={nameError}>
          <KouInput
            value={name}
            aria-invalid={Boolean(nameError)}
            onChange={(e) => setName(e.target.value)}
          />
        </KouField>
        <KouField label="仓库" required error={warehouseError}>
          <KouSelect
            value={warehouse}
            onChange={setWarehouse}
            placeholder="选择仓库"
            aria-invalid={Boolean(warehouseError)}
            options={WAREHOUSES}
          />
        </KouField>
      </div>
      <KouField label="备注" hint="选填">
        <KouTextarea value={note} onChange={(e) => setNote(e.target.value)} />
      </KouField>
      <div className="flex items-center justify-between gap-4">
        <KouCheckbox checked={checked} onChange={setChecked} label="到货后通知我" />
        <span className="flex items-center gap-2">
          加急
          <KouSwitch checked={urgent} onChange={setUrgent} label="加急" />
        </span>
      </div>
      <KouButton variant="primary" onClick={() => setSubmitted(true)}>
        提交
      </KouButton>
    </div>
  );
}

const PARTS = [
  { value: "M-1003", label: "铸件毛坯", hint: "M-1003" },
  { value: "M-1010", label: "焊丝", hint: "M-1010" },
  { value: "M-1024", label: "焊枪喷嘴", hint: "M-1024" },
  { value: "M-2001", label: "密封圈", hint: "M-2001" }
];

function SearchSelectDemo() {
  const [part, setPart] = useState("M-1010");
  return (
    <div className="max-w-sm">
      <KouField label="物料">
        <KouSelect value={part} onChange={setPart} options={PARTS} searchable />
      </KouField>
    </div>
  );
}

const COUNTED = WAREHOUSES.map((item, idx) => {
  const percent = [68, 25][idx];
  return { ...item, icon: <KouProgressRing value={percent} size={16} strokeWidth={2.5} />, hint: `${percent}%` };
});

function IconSelectDemo() {
  const [warehouse, setWarehouse] = useState("east");
  return (
    <div className="max-w-sm">
      <KouField label="仓库">
        <KouSelect value={warehouse} onChange={setWarehouse} options={COUNTED} />
      </KouField>
    </div>
  );
}

function TabsDemo() {
  const [tab, setTab] = useState<"all" | "open" | "done">("all");
  return (
    <KouTabs
      value={tab}
      onChange={setTab}
      items={[
        { value: "all", label: "全部", count: 42 },
        { value: "open", label: "进行中", count: 15 },
        { value: "done", label: "已完成", count: 27 }
      ]}
    />
  );
}

function PaginationDemo() {
  const [page, setPage] = useState(1);
  return <KouPagination page={page} pageSize={10} total={42} onChange={setPage} />;
}

function DrawerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <KouButton onClick={() => setOpen(true)}>打开详情</KouButton>
      <KouDrawer
        open={open}
        onClose={() => setOpen(false)}
        title="订单详情"
        footer={
          <KouButton variant="primary" onClick={() => setOpen(false)}>
            审核通过
          </KouButton>
        }
      >
        <p className="text-xs">按 Esc、点击背景或点“关闭”都可以收起。</p>
      </KouDrawer>
    </>
  );
}

function DatePickerDemo() {
  const [day, setDay] = useState("");
  const [range, setRange] = useState({ start: "", end: "" });
  return (
    <div className="max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-5">
      <KouField label="交货日期">
        <KouDatePicker value={day} onChange={setDay} />
      </KouField>
      <KouField label="统计时间">
        <KouDateRangePicker value={range} onChange={setRange} />
      </KouField>
    </div>
  );
}

export const FORM_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "form",
    category: "录入与导航",
    name: "表单",
    enName: "KouField",
    summary: "带标签、提示和错误信息的表单，包含下拉框、多行输入、勾选框和开关。",
    importStatement:
      'import { KouCheckbox, KouField, KouSelect, KouSwitch, KouTextarea } from "@kou-ui/react";',
    whenToUse: ["新建、编辑数据或修改设置。", "勾选框随表单一起提交，开关表示打开或关闭一项功能。"],
    demos: [
      {
        id: "form-demo",
        title: "完整表单",
        description: "直接点提交，可以看到错误提示。",
        tsxCode: `<KouField label="仓库" required error={error}>
  <KouSelect
    value={warehouse}
    onChange={setWarehouse}
    placeholder="选择仓库"
    aria-invalid={Boolean(error)}
    options={[{ value: "east", label: "东区仓库" }]}
  />
</KouField>
<KouField label="备注" hint="选填">
  <KouTextarea value={note} onChange={(e) => setNote(e.target.value)} />
</KouField>
<KouCheckbox checked={notify} onChange={setNotify} label="到货后通知我" />
<KouSwitch checked={urgent} onChange={setUrgent} label="加急" />`,
        render: () => <FormDemo />
      },
      {
        id: "select-search",
        title: "选项很多时可以搜索",
        description: "打开后直接输入，名称和编号都能匹配。",
        tsxCode: `<KouSelect value={part} onChange={setPart} options={parts} searchable />`,
        render: () => <SearchSelectDemo />
      },
      {
        id: "select-icon",
        title: "选项前显示图标",
        description: "可以放图标、头像或进度环，选中后也显示在按钮上。",
        tsxCode: `<KouSelect
  value={warehouse}
  onChange={setWarehouse}
  options={[{ value: "east", label: "东区仓库", icon: <KouProgressRing value={68} size={16} strokeWidth={2.5} />, hint: "68%" }]}
/>`,
        render: () => <IconSelectDemo />
      }
    ],
    props: [
      { prop: "KouField.label", description: "标签", type: "string", defaultVal: "-" },
      { prop: "KouField.required", description: "显示必填标记", type: "boolean", defaultVal: "false" },
      { prop: "KouField.hint", description: "输入框下方的提示", type: "string", defaultVal: "-" },
      { prop: "KouField.error", description: "错误信息，会替换提示", type: "string", defaultVal: "-" },
      { prop: "KouSelect.options", description: "选项", type: "readonly KouSelectOption[]", defaultVal: "-" },
      { prop: "KouSelectOption.icon", description: "选项前的图标", type: "ReactNode", defaultVal: "-" },
      { prop: "KouSelectOption.hint", description: "选项右侧的灰色小字", type: "string", defaultVal: "-" },
      { prop: "KouSelect.onChange", description: "选择后调用", type: "(value: string) => void", defaultVal: "-" },
      { prop: "KouSelect.searchable", description: "显示搜索框", type: "boolean", defaultVal: "false" },
      { prop: "KouSelect.quiet", description: "不带边框，适合放在工具栏里", type: "boolean", defaultVal: "false" },
      { prop: "KouCheckbox.indeterminate", description: "显示为部分选中", type: "boolean", defaultVal: "false" },
      { prop: "KouSwitch.label", description: "给读屏软件的名称，不显示", type: "string", defaultVal: "-" }
    ],
    tokens: ["--ctrl-radius", "--rule-strong", "--mark-alert", "--ink-1"]
  },
  {
    id: "date-picker",
    category: "录入与导航",
    name: "日期选择",
    enName: "KouDatePicker",
    summary: "选一天，或选开始和结束两天。",
    importStatement: 'import { KouDatePicker, KouDateRangePicker } from "@kou-ui/react";',
    whenToUse: ["填写交期、生日这类日期。", "按时间范围筛选数据时，用 KouDateRangePicker。"],
    demos: [
      {
        id: "date-picker-demo",
        title: "单日和范围",
        description: "点年月可以直接选月份。方向键换日期，Page Up 和 Page Down 换月。",
        tsxCode: `<KouDatePicker value={day} onChange={setDay} />
<KouDateRangePicker value={range} onChange={setRange} />`,
        render: () => <DatePickerDemo />
      }
    ],
    props: [
      { prop: "KouDatePicker.value", description: "日期，格式 2027-01-04，没选时是空字符串", type: "string", defaultVal: "-" },
      { prop: "KouDateRangePicker.value", description: "开始和结束日期", type: "KouDateRange", defaultVal: "-" },
      { prop: "onChange", description: "选好后调用，范围要两天都选好", type: "(value) => void", defaultVal: "-" },
      { prop: "min / max", description: "最早和最晚可选的日期", type: "string", defaultVal: "-" },
      { prop: "placeholder", description: "没选时的文字", type: "string", defaultVal: "选择日期" }
    ],
    tokens: ["--accent", "--accent-soft", "--vp-raised", "--shadow-pop"]
  },
  {
    id: "tabs",
    category: "录入与导航",
    name: "标签页",
    enName: "KouTabs",
    summary: "在同一页里切换不同的列表或内容，可以带数量。",
    importStatement: 'import { KouTabs } from "@kou-ui/react";',
    whenToUse: ["按状态筛选列表。", "只切换显示方式时，用分段控件。"],
    demos: [
      {
        id: "tabs-demo",
        title: "带数量的标签页",
        description: "屏幕太窄时可以左右滑动。",
        tsxCode: `<KouTabs
  value={tab}
  onChange={setTab}
  items={[
    { value: "all", label: "全部", count: 42 },
    { value: "open", label: "进行中", count: 15 }
  ]}
/>`,
        render: () => <TabsDemo />
      }
    ],
    props: [
      { prop: "items", description: "标签列表", type: "readonly KouTabItem<T>[]", defaultVal: "-" },
      { prop: "value", description: "当前标签", type: "T", defaultVal: "-" },
      { prop: "onChange", description: "切换后调用", type: "(value: T) => void", defaultVal: "-" }
    ],
    tokens: ["--ink-1", "--ink-2", "--rule"]
  },
  {
    id: "pagination",
    category: "录入与导航",
    name: "分页",
    enName: "KouPagination",
    summary: "显示当前范围和总数，点页码翻页。",
    importStatement: 'import { KouPagination } from "@kou-ui/react";',
    whenToUse: ["数据由服务器分页时单独使用。", "数据都在本地时，给数据表格设置 pageSize 就行。"],
    demos: [
      {
        id: "pagination-demo",
        title: "基础分页",
        description: "页码从 1 开始。",
        tsxCode: `<KouPagination page={page} pageSize={10} total={42} onChange={setPage} />`,
        render: () => <PaginationDemo />
      }
    ],
    props: [
      { prop: "page", description: "当前页，从 1 开始", type: "number", defaultVal: "-" },
      { prop: "pageSize", description: "每页条数", type: "number", defaultVal: "-" },
      { prop: "total", description: "总条数", type: "number", defaultVal: "-" },
      { prop: "onChange", description: "翻页后调用", type: "(page: number) => void", defaultVal: "-" }
    ],
    tokens: ["--ink-2"]
  },
  {
    id: "steps",
    category: "数据展示",
    name: "步骤",
    enName: "KouSteps",
    summary: "显示一个流程走到了哪一步。",
    importStatement: 'import { KouSteps } from "@kou-ui/react";',
    whenToUse: ["展示审批、生产或付款的进度。"],
    demos: [
      {
        id: "steps-demo",
        title: "订单流程",
        description: "current 等于步骤总数时，表示全部完成。",
        tsxCode: `<KouSteps
  current={2}
  items={[
    { title: "提交订单", note: "12-20" },
    { title: "审核", note: "12-21" },
    { title: "生产" },
    { title: "发货" }
  ]}
/>`,
        render: () => (
          <div className="max-w-xs">
            <KouSteps
              current={2}
              items={[
                { title: "提交订单", note: "12-20" },
                { title: "审核", note: "12-21" },
                { title: "生产" },
                { title: "发货" }
              ]}
            />
          </div>
        )
      }
    ],
    props: [
      { prop: "items", description: "步骤列表", type: "readonly KouStepItem[]", defaultVal: "-" },
      { prop: "current", description: "当前步骤，从 0 开始", type: "number", defaultVal: "-" }
    ],
    tokens: ["--ink-1", "--ink-3", "--rule-strong"]
  },
  {
    id: "drawer",
    category: "组合组件",
    name: "抽屉",
    enName: "KouDrawer",
    summary: "从右侧打开的面板，用来查看详情或填写短表单。",
    importStatement: 'import { KouDrawer } from "@kou-ui/react";',
    whenToUse: ["查看一行数据的详情，又不想离开列表。", "内容很长的表单，单独做一页。"],
    demos: [
      {
        id: "drawer-demo",
        title: "详情抽屉",
        description: "操作按钮放在底部。",
        tsxCode: `<KouDrawer
  open={open}
  onClose={() => setOpen(false)}
  title="订单详情"
  footer={<KouButton variant="primary">审核通过</KouButton>}
>
  ...
</KouDrawer>`,
        render: () => <DrawerDemo />
      }
    ],
    props: [
      { prop: "open", description: "是否打开", type: "boolean", defaultVal: "-" },
      { prop: "onClose", description: "请求关闭时调用", type: "() => void", defaultVal: "-" },
      { prop: "title", description: "标题", type: "string", defaultVal: "-" },
      { prop: "footer", description: "底部操作区", type: "ReactNode", defaultVal: "-" },
      { prop: "tone", description: "tray 是深色窄抽屉，适合放菜单", type: '"sheet" | "tray"', defaultVal: '"sheet"' }
    ],
    tokens: ["--vp-bg", "--rule"]
  }
];
