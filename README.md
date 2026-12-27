# kou_UI（扣 · 皇 · 工）

**以京漆之克制，扣重工之秩序。**  
*Kyoto Imperial Lacquer Restraint × Modern Industrial Instrument Precision — An anti-slop enterprise UI framework & deterministic 3-seed WCAG theme engine for the AI-native era.*

[![License: MIT](https://img.shields.io/badge/License-MIT-b83b2a.svg)](./LICENSE)
[![Packages](https://img.shields.io/badge/Packages-%40kou--ui%2Ftokens%20%7C%20%40kou--ui%2Freact-111317.svg)](#packages)
[![Zero Confetti](https://img.shields.io/badge/Aesthetic-Taste--Skill%20Baseline-1f5573.svg)](#six-iron-rules-六条核心视觉戒律)

- **在线官网与组件文档 (Live Portal & Docs)**: [https://hikariming.github.io/kou_UI/](https://hikariming.github.io/kou_UI/)
- **AI 原生防走样技能包 (For AI Agents)**: [`skills/kou-ui/SKILL.md`](./skills/kou-ui/SKILL.md)

---

## 为什么做 `kou_UI`？ (Why `kou_UI`?)

在 AI 辅助编码全面普及后，企业多项目研发面临的新灾难不再是“写不出页面”，而是不同成员与外包用提示词生成出千篇一律、满眼廉价感的 **AI 塑料风后台**——紫色霓虹渐变、顶部四个呆板等宽 KPI 方框、满屏红黄绿彩色碎胶囊（Badge Soup）、框套框卡片以及毫无信息量的灰色解释副标题。

**`kou`（Kō）** 凝聚了三重设计骨相，打造一套**从源头难以被写丑**的企业级设计体系：

1. **扣（Kou · Structural Interlock / 榫卯咬合）**：取自精密榫卯与作者之名「扣子」。外层深漆托盘三面环抱内嵌悬浮白纸视口；仅凭 **3 颗种子色**，用数学公式锁死全局 **35 项语义 CSS 变量**，跨团队协作零走样。
2. **皇（Kō · Kyoto Imperial Restraint / 京漆朱印）**：汲取京都古皇室漆器（`#111317`）、奉书白纸（`#ffffff`）与落款处唯一的一枚禁色朱砂印（`#b83b2a`）。**全屏仅主操作按钮可着实心主色**，禁绝五彩碎胶囊。
3. **工（Kō · Industrial Calibration / 重工刻度）**：融合瑞士网格与精密仪器底蕴——全局数字强制 `tabular-nums` 垂直对齐，非对称 `56px` 主态势锚点取代四等分卡片，无竖框台账与零第三方库膨胀的单色五阶热力图让每一像素服务于工程决策。

---

## 三套内置官方主题 (Official Themes)

| 主题 ID | 名称 | 三原色种子 (`sidebar × canvas × accent`) | 适用气质与场景 |
| :--- | :--- | :--- | :--- |
| `kyoto-vermilion` *(默认)* | **京漆朱印** · Kyoto Lacquer & Vermilion | `#111317 × #ffffff × #b83b2a` | 曜石黑漆侧栏 + 奉书纯白纸 + 皇室朱砂唯一印记，典雅威严 |
| `imperial-prussian` | **重工蓝印** · Imperial Iron & Blueprint | `#0c1726 × #f6f8fb × #1f5573` | 深海锻铁托盘 + 白磁素瓷冷白 + 重工蓝图钢青，高密度架构与金融台账 |
| `graphite-amber` | **玄铁金继** · Kurogane & Brass Kintsugi | `#08090b × #17191e × #c88723` | 真漆纯墨底壳 + 顶边 1px 镜面暗曜视口 + 金继黄铜单色刻度，护眼暗黑模式 |

---

## Packages

| 包名 | 依赖体积 | 说明 |
| :--- | :--- | :--- |
| [`@kou-ui/tokens`](./packages/tokens) | **0 Runtime Deps** | WCAG 2.1 相对亮度与对比度寻优算法、`createThemeTokens()` 三原色推导引擎、跨框架 [`kou.css`](./packages/tokens/styles/kou.css)（React / Vue 3 / Next.js / 原生 HTML 通用） |
| [`@kou-ui/react`](./packages/react) | React 18 / 19 | 15 个高定企业级原语与工作台组件（`KouAppShell`, `KouSidebar`, `KouViewportHeader`, `KouFocalMetric`, `KouTrendChart`, `KouMonochromeHeatmap`, `KouForensicsSplit`, `KouDataTable`, `KouCommandDialog`, `KouThemeStudio` 等） |
| [`skills/kou-ui`](./skills/kou-ui) | Markdown Skill | 可直接挂载至 DeepSeek Harness (`dsh`)、Antigravity、Claude Code 与 Cursor 的 AI 前端防走样护栏规范 |

---

## Six Iron Rules（六条核心视觉戒律）

1. **全页唯一实心主印记按钮**：每个视图顶栏仅允许 1 个 `<KouButton variant="primary">` 实心主色按钮；其余全部退居 `1px` 细墨线或静默悬停态。
2. **零彩色碎胶囊（No Badge Soup）**：废除满屏浅红/浅绿/浅黄底色药丸，统一采用 `1px` 墨线印签 `<KouChip>`（高危项仅前置 `5px` 朱砂印点）与 `<KouProgressRing>` 微环表盘。
3. **非对称 `56px` 主读数取代四等分卡片**：使用 `<KouFocalMetric>`（左七 `56px` 核心读数 + 右五仪器铭牌式规格台账），3 秒锁定主次。
4. **单色五阶墨韵图表**：折线图与热力矩阵严禁彩虹配色，由 `--accent` 与 `--vp-bg` 自动派生 `--h1` ~ `--h5` 五级单色墨阶。
5. **零框套框与 `≥ 12px` 字号底线**：严禁带边框卡片内套小卡片；最小字号锁定 `12px`（含 SVG 坐标轴），剔除无信息量的小灰字副标题。
6. **工程洁癖基线**：所有数值列开启 `tabular-nums` 等宽对齐，单文件严格 `< 500` 行，零 `any`。

---

## 快速使用 (Quick Start)

### 1. React 18/19 & Next.js

```tsx
import "@kou-ui/tokens/styles.css";
import {
  KouThemeProvider,
  KouAppShell,
  KouViewportHeader,
  KouFocalMetric
} from "@kou-ui/react";

export default function App() {
  return (
    <KouThemeProvider defaultTheme="kyoto-vermilion">
      <KouAppShell
        sidebar={{
          brandName: "kou_UI",
          brandSubtitle: "扣 · 皇 · 工",
          items: [{ id: "overview", label: "质量态势", icon: <Icon />, badge: 96 }],
          activeId: "overview",
          onSelect: console.log
        }}
      >
        <KouViewportHeader
          category="研发台账"
          title="全局态势"
          primaryAction={{ label: "签发简报", shortcut: "⌘E", onClick: () => {} }}
        />
        <div className="p-8">
          <KouFocalMetric
            caption="综合健康分（准入线 80）"
            value={96}
            verdict="符合准入基线"
            verdictTone="neutral"
            summary="全部子模块单文件均低于 400 行，零显式 any 与静默吞错。"
            specs={[
              { label: "架构耦合度", value: "92 / 100", note: "边界清晰" },
              { label: "阻断级慢查询", value: "0 处", note: "无 SELECT *" }
            ]}
          />
        </div>
      </KouAppShell>
    </KouThemeProvider>
  );
}
```

### 2. Vue 3 / Nuxt / Vanilla HTML（共享三原色引擎）

```ts
import "@kou-ui/tokens/styles.css";
import { applyThemeVariables } from "@kou-ui/tokens";

// 任意传入 3 个种子色，毫秒级自动推导全部 35 个 WCAG 高对比度变量与 5 阶热力墨色：
applyThemeVariables(document.documentElement, {
  sidebar: "#111317",
  canvas: "#ffffff",
  accent: "#b83b2a"
});
```

---

## 本地开发与验证 (Local Development)

```bash
git clone https://github.com/hikariming/kou_UI.git
cd kou_UI
pnpm install

pnpm test        # 运行三原色推导与 WCAG AA/AAA 对比度单元测试
pnpm build       # 编译 @kou-ui/tokens、@kou-ui/react 与官方门户文档站
pnpm dev         # 启动本地官方文档站 (http://127.0.0.1:4180)
```

## License

[MIT](./LICENSE) © hikariming
