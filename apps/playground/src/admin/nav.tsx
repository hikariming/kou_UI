import {
  AppWindow,
  Bot,
  CircleCheck,
  FileText,
  Gauge,
  House,
  LayoutGrid,
  Settings2,
  SquarePen,
  Table2,
  TriangleAlert,
  UserRound
} from "lucide-react";
import type { KouMenuItem } from "@kou-ui/react";

const ICON = 14;

export const DEMO_NAV: readonly KouMenuItem[] = [
  { id: "welcome", label: "欢迎", icon: <House size={ICON} /> },
  {
    id: "g-dashboard", group: "页面",
    label: "仪表盘",
    icon: <Gauge size={ICON} />,
    badge: 6,
    children: [
      { id: "analysis", label: "分析页" },
      { id: "quality", label: "质量总览" },
      { id: "monitor", label: "监控页" },
      { id: "workplace", label: "工作台" },
      { id: "overview", label: "核心指标" },
      { id: "screen", label: "数据大屏" }
    ]
  },
  {
    id: "g-form", group: "页面",
    label: "表单页",
    icon: <SquarePen size={ICON} />,
    badge: 3,
    children: [
      { id: "form-basic", label: "基础表单" },
      { id: "form-step", label: "分步表单" },
      { id: "form-advanced", label: "高级表单" }
    ]
  },
  {
    id: "g-list", group: "页面",
    label: "列表页",
    icon: <Table2 size={ICON} />,
    badge: 5,
    children: [
      { id: "list-search", label: "搜索列表" },
      { id: "list-table", label: "查询表格" },
      { id: "list-basic", label: "标准列表" },
      { id: "list-card", label: "卡片列表" },
      { id: "list-board", label: "看板" }
    ]
  },
  {
    id: "g-detail", group: "页面",
    label: "详情页",
    icon: <FileText size={ICON} />,
    badge: 2,
    children: [
      { id: "detail-basic", label: "基础详情页" },
      { id: "detail-advanced", label: "高级详情页" }
    ]
  },
  {
    id: "g-app", group: "应用",
    label: "应用",
    icon: <LayoutGrid size={ICON} />,
    badge: 3,
    children: [
      { id: "calendar", label: "日历" },
      { id: "files", label: "文件" },
      { id: "messages", label: "消息通知" }
    ]
  },
  {
    id: "g-admin", group: "应用",
    label: "管理页",
    icon: <Settings2 size={ICON} />,
    badge: 3,
    children: [
      { id: "members", label: "成员" },
      { id: "roles", label: "角色权限" },
      { id: "logs", label: "操作日志" }
    ]
  },
  { id: "assistant", group: "应用", label: "AI 助手", icon: <Bot size={ICON} /> },
  {
    id: "g-result", group: "状态与账户",
    label: "结果页",
    icon: <CircleCheck size={ICON} />,
    badge: 2,
    children: [
      { id: "result-success", label: "成功页" },
      { id: "result-fail", label: "失败页" }
    ]
  },
  {
    id: "g-error", group: "状态与账户",
    label: "异常页",
    icon: <TriangleAlert size={ICON} />,
    badge: 3,
    children: [
      { id: "403", label: "403" },
      { id: "404", label: "404" },
      { id: "500", label: "500" }
    ]
  },
  {
    id: "g-account", group: "状态与账户",
    label: "个人页",
    icon: <UserRound size={ICON} />,
    badge: 2,
    children: [
      { id: "profile", label: "个人中心" },
      { id: "settings", label: "个人设置" }
    ]
  },
  {
    id: "g-auth", group: "状态与账户",
    label: "登录页",
    icon: <AppWindow size={ICON} />,
    badge: 2,
    children: [
      { id: "login", label: "登录" },
      { id: "register", label: "注册" }
    ]
  }
];

export function demoTitle(page: string): { title: string; parent?: string } {
  for (const item of DEMO_NAV) {
    if (item.id === page) return { title: item.label };
    const child = item.children?.find((entry) => entry.id === page);
    if (child) return { title: child.label, parent: item.label };
  }
  return { title: "页面不存在" };
}
