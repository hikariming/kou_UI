import type { KouIconData } from "./types.js";

/** 项目管理 */
export const gantt: KouIconData = {
  id: "gantt",
  line: "M3.5 3.5v17h17M6.5 4h6.5v3h-6.5ZM14 14.5h6.5v3h-6.5Z",
  seal: "M9.5 9h7.5v3.5h-7.5Z"
};

export const milestone: KouIconData = {
  id: "milestone",
  line: "M3 18h5.5M15.5 18H21M12 13V3.5l7 3-7 3",
  seal: "M12 14.5l3.5 3.5-3.5 3.5L8.5 18Z"
};

export const criticalPath: KouIconData = {
  id: "criticalPath",
  line: "M3 9.75h4.5v4.5h-4.5ZM16.5 9.75h4.5v4.5h-4.5ZM9.75 16.25h4.5v4.5h-4.5ZM5.25 9.75v-4h3M15.75 5.75h3v4M5.25 14.25v4.25h4.5M14.25 18.5h4.5v-4.25",
  seal: "M9.25 3h5.5v5.5h-5.5Z"
};

export const kanban: KouIconData = {
  id: "kanban",
  line: "M3.5 3.5h4.5v17h-4.5ZM9.75 3.5h4.5v12h-4.5ZM16 3.5h4.5v6.5h-4.5Z",
  seal: "M15.5 13h5.5v7.5h-5.5Z"
};

export const wbs: KouIconData = {
  id: "wbs",
  line: "M12 8.5V12M5.75 15.5V12h12.5v3.5M12 12v3.5M3.5 15.5h4.5v5h-4.5ZM9.75 15.5h4.5v5h-4.5ZM16 15.5h4.5v5h-4.5Z",
  seal: "M9 3.5h6v5h-6Z"
};

export const burndown: KouIconData = {
  id: "burndown",
  line: "M3.5 3.5v17h17M6.75 6h3.75v4h3.75v4.5h2.25",
  seal: "M16.38 12.62h3.75v3.75h-3.75Z"
};

export const sprint: KouIconData = {
  id: "sprint",
  line: "M20 8.5A8.75 8.75 0 1 0 20.75 12M20.25 3.75V8.5H15.5",
  seal: "M9.75 9.75h4.5v4.5h-4.5Z"
};

export const timesheet: KouIconData = {
  id: "timesheet",
  line: "M8.5 3.5h7l5 5v7l-5 5h-7l-5 -5v-7ZM12 7v5l4 2.5",
  seal: "M10.5 10.5h3v3h-3Z"
};

export const workload: KouIconData = {
  id: "workload",
  line: "M4.75 7.25a3.25 3.25 0 1 0 6.5 0a3.25 3.25 0 1 0 -6.5 0ZM3 20.5v-3l2.5-3h5l2.5 3v3M16 20.5V13",
  seal: "M18 7h3.25v14.25h-3.25Z"
};

export const risk: KouIconData = {
  id: "risk",
  line: "M10.5 3.75h3L21 17.5l-1.5 3h-15L3 17.5ZM12 8.5v5",
  seal: "M10.75 15.75h2.5v2.5h-2.5Z"
};

export const dependency: KouIconData = {
  id: "dependency",
  line: "M5 3.5h5l1.5 1.5v4l-1.5 1.5h-5l-1.5 -1.5v-4ZM7.5 10.5v6.25h4.75M10 14l2.75 2.75L10 19.5",
  seal: "M14.75 13.25h6.25v7h-6.25Z"
};

export const delivery: KouIconData = {
  id: "delivery",
  line: "M12 3l8.25 4.4v9.2L12 21l-8.25-4.4V7.4ZM3.75 7.4L12 12l8.25-4.6M12 12v9",
  seal: "M14.25 14l3.75-2.1v3.9l-3.75 2.1Z"
};

export const approval: KouIconData = {
  id: "approval",
  line: "M11.5 20.5h-6L4 19V5l1.5-1.5H13L17.5 8v3M7.5 9h4.5M7.5 13h3.5",
  seal: "M14 14h7v7h-7Z"
};

export const ticket: KouIconData = {
  id: "ticket",
  line: "M3.5 5.5h17V10a2 2 0 0 0 0 4v4.5h-17V14a2 2 0 0 0 0-4ZM7.5 9.5h4M7.5 14.5h4",
  seal: "M13.5 10h4v4h-4Z"
};

export const portfolio: KouIconData = {
  id: "portfolio",
  line: "M8 3.5h8M6 6.5h12M5.5 9.5h13l2 2v7l-2 2h-13l-2 -2v-7Z",
  seal: "M9.75 12.75h4.5v4.5h-4.5Z"
};

export const change: KouIconData = {
  id: "change",
  line: "M10 7.5h10.5M17 4l3.5 3.5L17 11M20.5 16.5h-17M7 13l-3.5 3.5L7 20",
  seal: "M3.5 5.5h4v4h-4Z"
};
