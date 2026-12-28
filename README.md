<div align="center">

<a href="https://hikariming.github.io/kou_UI/"><img src="./.github/readme/demo.gif" alt="kou_UI 演示：设备停机后重新排产，项目延期后找回上线日期" width="100%"></a>

**面向工业、项目管理和企业后台的 React 与 Vue 组件库**<br>
React and Vue components for industrial and enterprise software

<a href="https://www.npmjs.com/package/@kou-ui/react"><img src="https://img.shields.io/npm/v/%40kou-ui%2Freact?label=react&style=flat-square&labelColor=1a1c21&color=b04c06" alt="React 包版本"></a> <a href="https://www.npmjs.com/package/@kou-ui/vue"><img src="https://img.shields.io/npm/v/%40kou-ui%2Fvue?label=vue&style=flat-square&labelColor=1a1c21&color=b04c06" alt="Vue 包版本"></a> <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-b04c06?style=flat-square&labelColor=1a1c21&color=b04c06" alt="MIT 许可"></a>

[在线文档](https://hikariming.github.io/kou_UI/) · [全部组件](https://hikariming.github.io/kou_UI/#components/overview) · [设计理念](https://hikariming.github.io/kou_UI/#design/values) · [更新日志](./CHANGELOG.md) · [English](./README.en.md)

</div>

```bash
npm install @kou-ui/react   # React 18、19
npm install @kou-ui/vue     # Vue 3.5 及以上
```

上面的动图不是设计稿，是用 kou_UI 做出来的真实界面，[打开就能操作](https://hikariming.github.io/kou_UI/)。

## 打开就能用的示例

<table>
<tr>
<td width="50%"><a href="https://hikariming.github.io/kou_UI/dispatch/"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/dispatch-dark.png"><img src="./.github/readme/dispatch-light.png" alt="产线调度台" width="100%"></picture></a></td>
<td width="50%"><a href="https://hikariming.github.io/kou_UI/admin/"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/admin-dark.png"><img src="./.github/readme/admin-light.png" alt="通用后台的分析页" width="100%"></picture></a></td>
</tr>
<tr>
<td><b><a href="https://hikariming.github.io/kou_UI/dispatch/">产线调度台</a></b><br>拖动排产、模拟故障、预览方案、撤销和回放</td>
<td><b><a href="https://hikariming.github.io/kou_UI/admin/">通用后台</a></b><br>33 个页面，仪表盘、表单、列表、详情都有</td>
</tr>
<tr>
<td><a href="https://hikariming.github.io/kou_UI/"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/sample-dark.png"><img src="./.github/readme/sample-light.png" alt="工单表格、产量图和日历" width="100%"></picture></a></td>
<td><a href="https://hikariming.github.io/kou_UI/gallery/"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/gallery-dark.png"><img src="./.github/readme/gallery-light.png" alt="组件展示" width="100%"></picture></a></td>
</tr>
<tr>
<td><b><a href="https://hikariming.github.io/kou_UI/">表格、图表和日期</a></b><br>筛选、排序、勾选、翻页，数字逐位对齐</td>
<td><b><a href="https://hikariming.github.io/kou_UI/gallery/">组件展示</a></b><br>所有组件铺在一起，都可以直接操作</td>
</tr>
</table>

## 27 类组件，React 和 Vue 各一套

<a href="https://hikariming.github.io/kou_UI/#components/overview"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/components-dark.png"><img src="./.github/readme/components-light.png" alt="27 类组件的示意图" width="100%"></picture></a>

每个组件都有可以运行的示例，以及 React、Vue 两种代码。适配亮色、暗色和触屏，[逐个查看](https://hikariming.github.io/kou_UI/#components/overview)。

## 50 个行业图标

<a href="https://hikariming.github.io/kou_UI/#icons"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/icons-dark.png"><img src="./.github/readme/icons-light.png" alt="工业、项目管理和金融图标" width="100%"></picture></a>

机床、甘特图、对账……工业、项目管理和金融里常用、通用图标库又少有的图标。线条切角，只有一处实心，像盖了一方印。[搜索和复制](https://hikariming.github.io/kou_UI/#icons)。

```tsx
import { KouIconRobotArm } from "@kou-ui/react/icons";   // Vue 用 @kou-ui/vue/icons

<KouIconRobotArm size={24} seal />   // seal：实心用主色
```

图标功能在 0.0.4 之后的版本提供。

## 换几个颜色，就是你的产品

<a href="https://hikariming.github.io/kou_UI/#theme-lab"><img src="./.github/readme/themes.png" alt="同一个页面的六种配色" width="100%"></a>

选好侧边栏、内容区和主色三个颜色，其余颜色自动算出，文字对比度也会跟着调整。内置 8 种主色和 8 种侧边栏底色，明暗两种模式都调好了。

```tsx
<KouAccentPicker />          // 让用户自己换主色
<KouAccentPicker sidebar />  // 再加上侧边栏底色
```

## 20 种语言

组件自带的文字（翻页、日历、空状态等）支持 20 种语言，默认是简体中文。网站也能切换，点左下角的语言图标。

```tsx
import { ja } from "@kou-ui/react/locales";   // Vue 用 @kou-ui/vue/locales

<KouThemeProvider locale={ja}>…</KouThemeProvider>
```

简体中文、繁體中文、English、日本語、한국어、Deutsch、Français、Español、Português、Italiano、Nederlands、Polski、Čeština、Русский、Українська、Türkçe、Tiếng Việt、ไทย、Bahasa Indonesia、हिन्दी

## 设计从哪里来

<a href="https://hikariming.github.io/kou_UI/#design/values"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/ideas-dark.png"><img src="./.github/readme/ideas-light.png" alt="京都、西泠印社和工业现场，分别变成细线留白、唯一的主按钮和对齐的数字" width="100%"></picture></a>

- **一页一印**：像一幅字只盖一方印，每页只有一个实心主按钮，留给最重要的操作。
- **留白分区**：底框托住一张圆角的纸，内容用留白和细线分开，不堆卡片。
- **数字可靠**：数字用等宽字体逐位对齐，只有异常才加标记。

## 开始使用

### React

```tsx
import "@kou-ui/react/styles.css";
import { KouAppShell, KouFocalMetric, KouThemeProvider, KouViewportHeader } from "@kou-ui/react";

export default function App() {
  return (
    <KouThemeProvider defaultTheme="kou-light">
      <KouAppShell
        sidebar={{
          brandName: "我的后台",
          items: [{ id: "overview", label: "总览" }],
          activeId: "overview",
          onSelect: console.log
        }}
      >
        <KouViewportHeader
          title="总览"
          primaryAction={{ label: "新建工单", onClick: () => {} }}
        />
        <div style={{ padding: 32 }}>
          <KouFocalMetric
            caption="设备综合效率"
            value="87.4%"
            verdict="达到目标"
            verdictTone="neutral"
            summary="比上月提高 1.2 个百分点。"
            specs={[
              { label: "今日产量", value: "12,480 件" },
              { label: "良品率", value: "99.2%" }
            ]}
          />
        </div>
      </KouAppShell>
    </KouThemeProvider>
  );
}
```

### Vue

<details>
<summary>展开 Vue 示例，以及和 React 版的用法对照</summary>

```vue
<script setup lang="ts">
import { ref } from "vue";
import "@kou-ui/vue/styles.css";
import { KouAppShell, KouDataTable, KouInput, KouThemeProvider, KouViewportHeader } from "@kou-ui/vue";

const page = ref("orders");
const keyword = ref("");
const items = [{ id: "orders", label: "订单" }];
const columns = [
  { key: "code", header: "单号" },
  { key: "amount", header: "金额", align: "right" as const }
];
const rows = [{ code: "SO-1001", amount: "12,480" }];
</script>

<template>
  <KouThemeProvider>
    <KouAppShell :sidebar="{ brandName: '我的后台', items, activeId: page }" @select="page = $event">
      <KouViewportHeader title="订单" :primary-action="{ label: '新建订单', onClick: () => {} }" />
      <div style="display: grid; gap: 16px; padding: 32px">
        <KouInput v-model="keyword" placeholder="搜索单号" />
        <KouDataTable :columns="columns" :rows="rows" :get-row-key="(row) => row.code">
          <template #cell-code="{ row }"><b>{{ row.code }}</b></template>
        </KouDataTable>
      </div>
    </KouAppShell>
  </KouThemeProvider>
</template>
```

和 React 版用法不同的地方：

| React | Vue |
| :--- | :--- |
| `value` + `onChange` | `v-model` |
| `open` + `onClose` | `v-model:open` |
| `onSelect` 等回调 | `@select` 等事件 |
| `footer`、`extra` 等传入的内容 | 同名插槽，如 `#footer` |
| `icon={<Send />}` | `:icon="Send"` |
| 表格列的 `render` | `#cell-列名` 插槽，或 `render` |

</details>

### 样式怎么引入

- 没用 Tailwind：引入 `@kou-ui/react/styles.css` 或 `@kou-ui/vue/styles.css`，里面已经包含组件样式和主题变量。
- 用 Tailwind 4：不要引入上面的文件，在自己的 CSS 里这样写（`@source` 路径相对于这个 CSS 文件）：

```css
@import "tailwindcss";
@import "@kou-ui/tokens/styles.css";
@source "../node_modules/@kou-ui/react/dist"; /* Vue 换成 @kou-ui/vue/dist */
```

### 不用框架

```ts
import "@kou-ui/tokens/styles.css";
import { applyThemeVariables } from "@kou-ui/tokens";

applyThemeVariables(document.documentElement, {
  sidebar: "#111317",
  canvas: "#ffffff",
  accent: "#b04c06"
});
```

## 包

| 包名 | 说明 |
| :--- | :--- |
| [`@kou-ui/tokens`](./packages/tokens) | 主题变量和亮色、暗色两种模式，没有其他依赖，任何框架都能用 |
| [`@kou-ui/react`](./packages/react) | 布局、表单、表格和图表等 React 组件，支持 React 18 和 19 |
| [`@kou-ui/vue`](./packages/vue) | 同一套组件的 Vue 版，支持 `v-model` 和插槽，需要 Vue 3.5 以上 |
| [`skills/kou-ui`](./skills/kou-ui) | 给 AI 编码工具用的设计规则，复制到你的技能目录就能用 |

## 本地开发


```bash
git clone https://github.com/hikariming/kou_UI.git
cd kou_UI
pnpm install
pnpm build
pnpm dev         # http://127.0.0.1:4180
pnpm test
```

现在是 0.0.4，接口还可能调整。想参与的话，先看[贡献指南](./CONTRIBUTING.md)。

## License

[MIT](./LICENSE) © hikariming
