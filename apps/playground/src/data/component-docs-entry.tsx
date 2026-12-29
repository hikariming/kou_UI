import { useState } from "react";
import { KouField, KouMultiSelect, KouNumberInput, KouTimePicker, KouTransfer, KouTree, KouTreeSelect, type KouTreeNode } from "@kou-ui/react";
import type { ComponentDocSpec, ComponentPropRow } from "./component-doc-types.js";

const row = (prop: string, description: string, type: string, defaultVal = "-"): ComponentPropRow => ({ prop, description, type, defaultVal });

const SITES: readonly KouTreeNode[] = [
  {
    id: "east",
    label: "东区工厂",
    hint: "5",
    children: [
      {
        id: "weld",
        label: "焊接车间",
        hint: "3",
        children: [
          { id: "robot-1", label: "1 号机器人" },
          { id: "robot-2", label: "2 号机器人" },
          { id: "press-1", label: "1 号冲床", disabled: true }
        ]
      },
      {
        id: "paint",
        label: "喷涂车间",
        hint: "2",
        children: [
          { id: "booth-1", label: "1 号喷房" },
          { id: "oven-1", label: "烘干炉" }
        ]
      }
    ]
  },
  { id: "west", label: "西区工厂", hint: "1", children: [{ id: "pack-1", label: "包装线" }] }
];

const SKILLS = [
  { value: "weld", label: "焊接", hint: "12" },
  { value: "paint", label: "喷涂", hint: "8" },
  { value: "assembly", label: "装配", hint: "21" },
  { value: "check", label: "质检", hint: "6" },
  { value: "crane", label: "吊装", hint: "3" }
];

const OPERATORS = [
  { id: "1", label: "陈立", hint: "A-01" },
  { id: "2", label: "林晓", hint: "A-02" },
  { id: "3", label: "周航", hint: "A-03", disabled: true },
  { id: "4", label: "吴敏", hint: "B-01" },
  { id: "5", label: "赵宁", hint: "B-02" }
];

function NumberDemo() {
  const [count, setCount] = useState<number | null>(40);
  const [size, setSize] = useState<number | null>(12.5);
  return (
    <div className="max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-5">
      <KouField label="数量" hint="1 到 500">
        <KouNumberInput value={count} onChange={setCount} min={1} max={500} unit="件" />
      </KouField>
      <KouField label="厚度">
        <KouNumberInput value={size} onChange={setSize} min={0} step={0.05} precision={2} unit="mm" />
      </KouField>
    </div>
  );
}

function TimeDemo() {
  const [start, setStart] = useState("08:30");
  const [exact, setExact] = useState("");
  return (
    <div className="max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-5">
      <KouField label="开始时间">
        <KouTimePicker value={start} onChange={setStart} minuteStep={5} />
      </KouField>
      <KouField label="停机时间">
        <KouTimePicker value={exact} onChange={setExact} seconds />
      </KouField>
    </div>
  );
}

function MultiSelectDemo() {
  const [skills, setSkills] = useState<readonly string[]>(["weld", "check"]);
  return (
    <div className="max-w-sm">
      <KouField label="需要的技能">
        <KouMultiSelect options={SKILLS} value={skills} onChange={setSkills} />
      </KouField>
    </div>
  );
}

function TreeDemo() {
  const [current, setCurrent] = useState("robot-1");
  return (
    <div className="max-w-sm">
      <KouTree label="设备" nodes={SITES} selectedId={current} onSelect={setCurrent} />
    </div>
  );
}

function CheckTreeDemo() {
  const [checked, setChecked] = useState<readonly string[]>(["robot-1", "booth-1", "oven-1"]);
  return (
    <div className="max-w-sm">
      <KouTree label="巡检范围" nodes={SITES} defaultExpanded="all" checked={checked} onCheck={setChecked} />
    </div>
  );
}

function TreeSelectDemo() {
  const [machine, setMachine] = useState("booth-1");
  return (
    <div className="max-w-sm">
      <KouField label="设备">
        <KouTreeSelect nodes={SITES} value={machine} onChange={setMachine} leafOnly />
      </KouField>
    </div>
  );
}

function TransferDemo() {
  const [crew, setCrew] = useState<readonly string[]>(["3", "4"]);
  return (
    <div className="max-w-2xl">
      <KouTransfer items={OPERATORS} value={crew} onChange={setCrew} titles={["全部人员", "本班人员"]} searchable />
    </div>
  );
}

export const ENTRY_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "number-input",
    category: "录入与导航",
    name: "数字输入框",
    enName: "KouNumberInput",
    summary: "带单位、步长和范围的数字。",
    importStatement: 'import { KouNumberInput } from "@kou-ui/react";',
    whenToUse: ["填写数量、尺寸、温度等需要准确的数字。", "只要大致的值时，用滑块。"],
    demos: [
      {
        id: "number-input-demo",
        title: "数量和尺寸",
        description: "按上下键加减，同时按住 Shift 一次变化十倍。超出范围的数字会改成最近的允许值。",
        tsxCode: `<KouNumberInput value={count} onChange={setCount} min={1} max={500} unit="件" />
<KouNumberInput value={size} onChange={setSize} min={0} step={0.05} precision={2} unit="mm" />`,
        render: () => <NumberDemo />
      }
    ],
    props: [
      row("value", "当前数字，没有填写时是 null", "number | null"),
      row("onChange", "按回车、离开输入框或加减时调用", "(next: number | null) => void"),
      row("min / max", "允许的范围", "number"),
      row("step", "每次加减多少", "number", "1"),
      row("precision", "小数位数", "number"),
      row("unit", "单位", "string")
    ],
    tokens: ["--rule-strong", "--accent-ink", "--ink-3", "--ctrl-radius"]
  },
  {
    id: "time-picker",
    category: "录入与导航",
    name: "时间选择",
    enName: "KouTimePicker",
    summary: "选择几点几分，需要时精确到秒。",
    importStatement: 'import { KouTimePicker } from "@kou-ui/react";',
    whenToUse: ["排班、预约，或补录一件事发生的时间。"],
    demos: [
      {
        id: "time-picker-demo",
        title: "排班和停机记录",
        description: "左边每 5 分钟一档，右边精确到秒。方向键可以换列和换值。",
        tsxCode: `<KouTimePicker value={start} onChange={setStart} minuteStep={5} />
<KouTimePicker value={exact} onChange={setExact} seconds />`,
        render: () => <TimeDemo />
      }
    ],
    props: [
      row("value", "HH:mm 或 HH:mm:ss，没有选择时是空字符串", "string"),
      row("onChange", "选择后调用", "(next: string) => void"),
      row("seconds", "是否选择秒", "boolean", "false"),
      row("minuteStep", "每隔几分钟一个选项", "number", "1")
    ],
    tokens: ["--accent-soft", "--accent-ink", "--rule", "--shadow-pop"]
  },
  {
    id: "multi-select",
    category: "录入与导航",
    name: "多选下拉框",
    enName: "KouMultiSelect",
    summary: "选择多项，输入文字可以搜索。",
    importStatement: 'import { KouMultiSelect } from "@kou-ui/react";',
    whenToUse: ["选项较多，并且可以选好几项。", "只有三五个选项时，直接列出勾选框。"],
    demos: [
      {
        id: "multi-select-demo",
        title: "搜索并选择",
        description: "输入文字筛选，回车勾选，退格键去掉最后一项。",
        tsxCode: `<KouMultiSelect options={skills} value={picked} onChange={setPicked} />`,
        render: () => <MultiSelectDemo />
      }
    ],
    props: [
      row("options", "选项", "readonly KouSelectOption[]"),
      row("value", "已选项的值", "readonly string[]"),
      row("onChange", "选择后调用", "(next: string[]) => void"),
      row("placeholder", "没有选择时显示的文字", "string")
    ],
    tokens: ["--vp-well", "--rule", "--accent", "--chip-radius"]
  },
  {
    id: "tree-select",
    category: "录入与导航",
    name: "树选择",
    enName: "KouTreeSelect",
    summary: "从多级数据里选一项，并显示完整路径。",
    importStatement: 'import { KouTreeSelect } from "@kou-ui/react";',
    whenToUse: ["选择设备、部门、地区等有上下级的数据。"],
    demos: [
      {
        id: "tree-select-demo",
        title: "选择设备",
        description: "可以逐级展开，也可以直接搜索。这里只能选最末一级。",
        tsxCode: `<KouTreeSelect nodes={sites} value={machine} onChange={setMachine} leafOnly />`,
        render: () => <TreeSelectDemo />
      }
    ],
    props: [
      row("nodes", "树的数据", "readonly KouTreeNode[]"),
      row("value", "选中项的 id，没有选择时是空字符串", "string"),
      row("onChange", "选择后调用", "(next: string) => void"),
      row("leafOnly", "只能选最末一级", "boolean", "false")
    ],
    tokens: ["--vp-raised", "--shadow-pop", "--accent-ink", "--rule-strong"]
  },
  {
    id: "transfer",
    category: "录入与导航",
    name: "穿梭框",
    enName: "KouTransfer",
    summary: "在两个列表之间移动项目。",
    importStatement: 'import { KouTransfer } from "@kou-ui/react";',
    whenToUse: ["分配人员、权限或设备，需要同时看到已选和未选。"],
    demos: [
      {
        id: "transfer-demo",
        title: "安排本班人员",
        description: "勾选后点中间的箭头移动。手机上两个列表上下排列。",
        tsxCode: `<KouTransfer items={people} value={crew} onChange={setCrew} titles={["全部人员", "本班人员"]} searchable />`,
        render: () => <TransferDemo />
      }
    ],
    props: [
      row("items", "全部项目", "readonly KouTransferItem[]"),
      row("value", "右侧项目的 id", "readonly string[]"),
      row("onChange", "移动后调用", "(next: string[]) => void"),
      row("titles", "左右两侧的标题", "readonly [string, string]"),
      row("searchable", "显示搜索框", "boolean", "false")
    ],
    tokens: ["--rule", "--rule-strong", "--panel-radius", "--accent"]
  },
  {
    id: "tree",
    category: "数据展示",
    name: "树",
    enName: "KouTree",
    summary: "展示上下级关系，可以选中或勾选。",
    importStatement: 'import { KouTree } from "@kou-ui/react";',
    whenToUse: ["工厂、车间、设备这类有上下级的数据。", "只有一级时用列表，页面导航用侧边菜单。"],
    demos: [
      {
        id: "tree-demo",
        title: "选中一项",
        description: "方向键移动、展开和收起。",
        tsxCode: `<KouTree label="设备" nodes={sites} selectedId={current} onSelect={setCurrent} />`,
        render: () => <TreeDemo />
      },
      {
        id: "tree-check",
        title: "勾选多项",
        description: "勾选上级会选中下面全部可用的项目。",
        tsxCode: `<KouTree label="巡检范围" nodes={sites} defaultExpanded="all" checked={checked} onCheck={setChecked} />`,
        render: () => <CheckTreeDemo />
      }
    ],
    props: [
      row("nodes", "树的数据", "readonly KouTreeNode[]"),
      row("defaultExpanded", "一开始展开哪些", 'readonly string[] | "all"', "[]"),
      row("selectedId", "选中项的 id", "string"),
      row("onSelect", "选中时调用，不设置就不能选中", "(id: string) => void"),
      row("checked", "已勾选的末级 id，设置后显示勾选框", "readonly string[]"),
      row("onCheck", "勾选后调用", "(next: string[]) => void"),
      row("leafOnly", "只能选最末一级", "boolean", "false")
    ],
    tokens: ["--rule-strong", "--vp-well", "--accent-ink", "--accent"]
  }
];
