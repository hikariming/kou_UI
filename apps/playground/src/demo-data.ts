import type {
  KouForensicsItem,
  KouHeatmapRow,
  KouTrendPoint
} from "@kou-ui/react";

export const DEMO_TREND_POINTS: readonly KouTrendPoint[] = [
  { label: "W1", primary: 16, secondary: 78, readout: "W1 · 78分 · 1.3x" },
  { label: "W2", primary: 20, secondary: 74, readout: "W2 · 74分 · 1.6x" },
  { label: "W3", primary: 27, secondary: 68, readout: "W3 · 68分 · 2.1x" },
  { label: "W4", primary: 35, secondary: 61, readout: "W4 · 61分 · 2.6x" },
  { label: "W5", primary: 45, secondary: 53, readout: "W5 · 53分 · 3.2x" },
  { label: "W6", primary: 52, secondary: 48, readout: "W6 · 48分 · 3.7x" },
  { label: "W7", primary: 62, secondary: 41, readout: "W7 · 41分 · 4.3x" },
  { label: "W8", primary: 71, secondary: 36, readout: "W8 · 36分 · 4.8x" },
  { label: "W9", primary: 80, secondary: 32, readout: "W9 · 32分 · 5.2x" },
  { label: "W10", primary: 86, secondary: 28, readout: "W10 · 28分 · 5.5x" },
  { label: "W11", primary: 92, secondary: 25, readout: "W11 · 25分 · 5.7x" },
  { label: "W12", primary: 96, secondary: 23, readout: "W12 · 23分 · 5.9x" }
];

export const DEMO_HEATMAP_ROWS: readonly KouHeatmapRow[] = [
  { label: "order-core", levels: [2, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5] },
  { label: "ai-gateway", levels: [1, 1, 2, 3, 3, 4, 4, 5, 5, 4, 5, 5] },
  { label: "portal-web", levels: [1, 2, 2, 3, 4, 4, 3, 4, 5, 5, 4, 5] },
  { label: "agent-tools", levels: [1, 1, 1, 2, 2, 3, 3, 3, 4, 3, 4, 3] },
  { label: "kou-tokens", levels: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] }
];

export const DEMO_FORENSICS_ITEMS: readonly KouForensicsItem[] = [
  {
    id: "KOU-101",
    score: 12,
    title: "core-backend · 分布式锁静默吞错与 80 处循环体 N+1 查库",
    scaleMeta: "28.7w行",
    owner: "Alex Chen",
    date: "2026-12-03",
    inspectorTitle: "静默吞错掩盖数据库断连",
    fileLocation: "services/common/lock/DistributedLockServiceImpl.java:254",
    advice: "仅捕获 DuplicateKeyException，连接异常必须向上抛出报警",
    lines: [
      { lineNumber: 252, content: "return jdbcTemplate.update(sql) > 0;" },
      { lineNumber: 253, content: "} catch (Exception e) {" },
      {
        lineNumber: 254,
        content: "  return false; // 隐患：DB 断连被伪装成未抢到锁",
        highlighted: true
      },
      { lineNumber: 255, content: "}" }
    ]
  },
  {
    id: "KOU-102",
    score: 17,
    title: "portal-web · 88 个超大单页组件拆分与 668 处显式 any 逃逸",
    scaleMeta: "22.2w行",
    owner: "Mia Wang",
    date: "2026-12-11",
    inspectorTitle: "屏蔽门禁注释与显式 any 泛滥",
    fileLocation: "apps/portal/src/views/settings/workflow-editor.vue:1412",
    advice: "接入 kou_UI 标准组件与 OpenAPI 强类型，按抽屉拆分子模块",
    lines: [
      { lineNumber: 1410, content: "// 单文件达 3,455 行，多人合码频繁冲突" },
      {
        lineNumber: 1411,
        content: "// eslint-disable-next-line @typescript-eslint/no-explicit-any",
        highlighted: true
      },
      {
        lineNumber: 1412,
        content: "const handleSaveBaseline = async (payload: any) => {",
        highlighted: true
      },
      { lineNumber: 1413, content: "  return (await saveApi(payload)) as any;" }
    ]
  },
  {
    id: "KOU-103",
    score: 40,
    title: "agent-orchestrator · SSE 流式请求路径 42 处同步 IO 阻塞",
    scaleMeta: "11.5w行",
    owner: "Leo Liu",
    date: "2026-12-17",
    inspectorTitle: "流式推理主线程同步读盘阻塞事件循环",
    fileLocation: "apps/server/src/modules/agent/tools/lite.tools.ts:56",
    advice: "统一替换为 node:fs/promises 异步读写并清理冻结冗余模块",
    lines: [
      { lineNumber: 54, content: "export async function loadPrompt(filePath: string) {" },
      { lineNumber: 55, content: "  if (!fs.existsSync(filePath)) return null;" },
      {
        lineNumber: 56,
        content: "  return fs.readFileSync(filePath, 'utf8'); // 阻塞主事件循环",
        highlighted: true
      },
      { lineNumber: 57, content: "}" }
    ]
  },
  {
    id: "KOU-104",
    score: 100,
    title: "kou-ui/tokens · 零外部依赖三原色推导引擎自检通过",
    scaleMeta: "0.24w行",
    owner: "扣子",
    date: "2026-12-27",
    inspectorTitle: "确定性 WCAG 对比度与五阶单色热力推导",
    fileLocation: "packages/tokens/src/engine.ts:74",
    advice: "全部单文件低于 350 行、零 any、零静默吞错，符合开源基线",
    lines: [
      { lineNumber: 73, content: '"--h1": mixHex(canvas, accent, vpDark ? 0.1 : 0.08),' },
      { lineNumber: 74, content: '"--h2": mixHex(canvas, accent, 0.26),' },
      { lineNumber: 75, content: '"--h3": mixHex(canvas, accent, 0.48),' },
      { lineNumber: 76, content: '"--h5": accent,' }
    ]
  }
];

export interface RepoLedgerRow {
  repo: string;
  stack: string;
  loc: string;
  godFiles: number;
  healthScore: number;
}

export const DEMO_TABLE_ROWS: readonly RepoLedgerRow[] = [
  { repo: "kou-ui/tokens", stack: "TypeScript (0 deps)", loc: "420", godFiles: 0, healthScore: 100 },
  { repo: "kou-ui/react", stack: "React 19 + SVG", loc: "1,180", godFiles: 0, healthScore: 100 },
  { repo: "agent-orchestrator", stack: "NestJS + Prisma", loc: "115,400", godFiles: 28, healthScore: 40 },
  { repo: "portal-web", stack: "Vue 3 + Vite", loc: "221,900", godFiles: 88, healthScore: 17 },
  { repo: "core-backend", stack: "Spring Boot 3", loc: "287,002", godFiles: 86, healthScore: 12 }
];
