import { useState } from "react";
import { KouIconForklift, KouIconRobotArm } from "@kou-ui/react/icons";
import { KouButton, KouEmpty, KouList, KouPopconfirm, KouSkeleton, KouToastProvider, KouTooltip, useKouToast } from "@kou-ui/react";
import type { ComponentDocSpec, ComponentPropRow } from "./component-doc-types.js";

const row = (prop: string, description: string, type: string, defaultVal = "-"): ComponentPropRow => ({ prop, description, type, defaultVal });

const RECORDS = [
  { id: "1", title: "1 号机器人停机", text: "焊枪温度过高，已通知维修。", meta: "14:32", leading: <KouIconRobotArm size={16} /> },
  { id: "2", title: "物料已送达", text: "铸件毛坯，400 件。", meta: "13:05", leading: <KouIconForklift size={16} /> },
  { id: "3", title: "2 号机器人恢复运行", text: "停机 18 分钟。", meta: "11:47", leading: <KouIconRobotArm size={16} /> }
];

function ListDemo() {
  const [current, setCurrent] = useState("1");
  return (
    <KouList
      label="今日记录"
      items={RECORDS}
      selectedId={current}
      onSelect={(item) => setCurrent(item.id)}
      actions={() => <KouButton variant="ghost" size="sm">处理</KouButton>}
    />
  );
}

function ToastButtons() {
  const toast = useKouToast();
  return (
    <div className="flex flex-wrap gap-2">
      <KouButton onClick={() => toast({ title: "已保存", tone: "success" })}>保存</KouButton>
      <KouButton onClick={() => toast({ title: "已归档 3 张工单", action: { label: "撤销", onClick: () => toast("已撤销") } })}>归档</KouButton>
      <KouButton onClick={() => toast({ title: "没有保存", text: "网络断开了，请重试。", tone: "error" })}>模拟失败</KouButton>
    </div>
  );
}

function PopconfirmDemo() {
  const [removed, setRemoved] = useState(false);
  return (
    <KouPopconfirm title="删除这张工单？" text="删除后不能恢复。" confirmLabel="删除" danger onConfirm={() => setRemoved(true)}>
      <KouButton disabled={removed}>{removed ? "已删除" : "删除工单"}</KouButton>
    </KouPopconfirm>
  );
}

export const FEEDBACK_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "list",
    category: "数据展示",
    name: "列表",
    enName: "KouList",
    summary: "用细线分开的记录，适合逐条阅读。",
    importStatement: 'import { KouList } from "@kou-ui/react";',
    whenToUse: ["消息、日志、待办等以文字为主的内容。", "需要比较多列数字时，用数据表格。"],
    demos: [
      {
        id: "list-demo",
        title: "今日记录",
        description: "点一行可以选中，右侧放这一行的操作。",
        tsxCode: `<KouList
  label="今日记录"
  items={records}
  selectedId={current}
  onSelect={(item) => setCurrent(item.id)}
  actions={(item) => <KouButton variant="ghost" size="sm">处理</KouButton>}
/>`,
        render: () => <ListDemo />
      }
    ],
    props: [
      row("items", "每行的标题、说明、图标和右侧信息", "readonly KouListItem[]"),
      row("selectedId", "选中项的 id", "string"),
      row("onSelect", "点一行时调用，不设置就不能点", "(item: Item) => void"),
      row("actions", "每行右侧的按钮", "(item: Item) => ReactNode"),
      row("loading", "正在加载", "boolean", "false"),
      row("empty", "没有内容时显示什么", "ReactNode"),
      row("onMore", "设置后显示“加载更多”", "() => void")
    ],
    tokens: ["--rule", "--vp-well", "--accent-ink", "--ink-2"]
  },
  {
    id: "empty",
    category: "数据展示",
    name: "空状态与骨架屏",
    enName: "KouEmpty",
    summary: "没有内容和正在加载时，页面显示什么。",
    importStatement: 'import { KouEmpty, KouSkeleton } from "@kou-ui/react";',
    whenToUse: ["列表为空时，告诉用户下一步做什么。", "加载超过半秒时，用骨架屏占好位置。"],
    demos: [
      {
        id: "empty-demo",
        title: "没有内容",
        description: "说明原因，再给一个按钮。",
        tsxCode: `<KouEmpty title="还没有工单" text="新建后会显示在这里。">
  <KouButton>新建工单</KouButton>
</KouEmpty>`,
        render: () => (
          <KouEmpty title="还没有工单" text="新建后会显示在这里。">
            <KouButton>新建工单</KouButton>
          </KouEmpty>
        )
      },
      {
        id: "skeleton-demo",
        title: "正在加载",
        description: "行数和真实内容接近，加载完页面就不会跳动。",
        tsxCode: `<KouSkeleton leading rows={3} />`,
        render: () => <div className="max-w-md"><KouSkeleton leading rows={3} /></div>
      }
    ],
    props: [
      row("KouEmpty.title", "标题", "string"),
      row("KouEmpty.text", "下一步做什么", "ReactNode"),
      row("KouEmpty.children", "按钮", "ReactNode"),
      row("KouSkeleton.rows", "行数", "number", "3"),
      row("KouSkeleton.leading", "左侧留出图标的位置", "boolean", "false")
    ],
    tokens: ["--rule-strong", "--accent", "--vp-hover", "--ink-2"]
  },
  {
    id: "toast",
    category: "组合组件",
    name: "轻提示",
    enName: "KouToastProvider",
    summary: "在屏幕底部告诉用户操作结果。",
    importStatement: 'import { KouToastProvider, useKouToast } from "@kou-ui/react";',
    whenToUse: ["保存、归档等操作完成后，给一句反馈。", "页面上一直存在的问题，用提示条。"],
    demos: [
      {
        id: "toast-demo",
        title: "成功、撤销和失败",
        description: "提示 4 秒后消失，鼠标停在上面时不会。失败的提示要手动关闭。",
        tsxCode: `// 放在应用最外层，KouThemeProvider 里面
<KouToastProvider>{app}</KouToastProvider>

const toast = useKouToast();
toast({ title: "已保存", tone: "success" });
toast({ title: "已归档 3 张工单", action: { label: "撤销", onClick: undo } });
toast({ title: "没有保存", text: "网络断开了，请重试。", tone: "error" });`,
        render: () => <KouToastProvider><ToastButtons /></KouToastProvider>
      }
    ],
    props: [
      row("title", "标题", "string"),
      row("text", "补充说明", "string"),
      row("tone", "提示的类型", '"info" | "success" | "error"', '"info"'),
      row("action", "一个可以马上做的操作，比如撤销", "{ label: string; onClick: () => void }"),
      row("duration", "几毫秒后消失，0 表示不消失", "number", "4000")
    ],
    tokens: ["--vp-raised", "--shadow-pop", "--accent-ink", "--mark-alert"]
  },
  {
    id: "tooltip",
    category: "组合组件",
    name: "气泡提示与确认",
    enName: "KouTooltip",
    summary: "解释一个按钮，或在按钮旁边再确认一次。",
    importStatement: 'import { KouPopconfirm, KouTooltip } from "@kou-ui/react";',
    whenToUse: ["只有图标的按钮，用气泡说明它的作用。触屏上不显示，重要的内容要写在页面里。", "删除一条数据前再问一次。需要读更多内容时，用对话框。"],
    demos: [
      {
        id: "tooltip-demo",
        title: "说明按钮的作用",
        description: "鼠标停留或用键盘选中时出现。",
        tsxCode: `<KouTooltip text="呼叫叉车">
  <KouButton aria-label="呼叫叉车"><KouIconForklift size={14} /></KouButton>
</KouTooltip>`,
        render: () => (
          <KouTooltip text="呼叫叉车">
            <KouButton aria-label="呼叫叉车"><KouIconForklift size={14} /></KouButton>
          </KouTooltip>
        )
      },
      {
        id: "popconfirm-demo",
        title: "删除前确认",
        description: "打开后先选中“取消”，连按两次回车也不会误删。",
        tsxCode: `<KouPopconfirm title="删除这张工单？" text="删除后不能恢复。" confirmLabel="删除" danger onConfirm={remove}>
  <KouButton>删除工单</KouButton>
</KouPopconfirm>`,
        render: () => <PopconfirmDemo />
      }
    ],
    props: [
      row("KouTooltip.text", "气泡里的文字", "string"),
      row("KouPopconfirm.title", "要确认的问题", "string"),
      row("KouPopconfirm.text", "补充说明", "ReactNode"),
      row("KouPopconfirm.confirmLabel", "确认按钮的文字", "string"),
      row("KouPopconfirm.danger", "操作不能恢复", "boolean", "false"),
      row("KouPopconfirm.onConfirm", "确认后调用，返回 Promise 时显示加载", "() => unknown")
    ],
    tokens: ["--ink-1", "--vp-bg", "--shadow-pop", "--mark-alert"]
  }
];
