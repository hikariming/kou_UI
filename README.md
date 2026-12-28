# kou_UI

**给严肃工作用的界面。** 面向工业、项目管理和企业后台的 React 与 Vue 组件库。

*React and Vue components for industrial and enterprise software.*

[在线文档](https://hikariming.github.io/kou_UI/) · [通用后台](https://hikariming.github.io/kou_UI/admin/) · [产线调度台](https://hikariming.github.io/kou_UI/dispatch/) · [组件展示](https://hikariming.github.io/kou_UI/gallery/) · [MIT License](./LICENSE)

```bash
npm install @kou-ui/react   # React 18、19
npm install @kou-ui/vue     # Vue 3.5 及以上
```

> 现在是 0.0.2，接口还可能调整。每个版本改了什么见[更新日志](./CHANGELOG.md)。

## 设计理念

kou_UI 取京都的克制与柔和，取西泠印社方寸之间的章法，用在生产、财务、运维这些不能看错的地方。

- **一页一印**：像一幅字只盖一方印，每页只有一个实心主按钮，留给最重要的操作。
- **留白分区**：底框托住一张圆角的纸，内容用留白和细线分开，不堆卡片。
- **数字可靠**：数字用等宽字体逐位对齐，只有异常才加标记。

## 包

| 包名 | 说明 |
| :--- | :--- |
| [`@kou-ui/tokens`](./packages/tokens) | 主题变量和亮色、暗色两种模式，没有其他依赖，任何框架都能用 |
| [`@kou-ui/react`](./packages/react) | 布局、表单、表格和图表等 React 组件，支持 React 18 和 19 |
| [`@kou-ui/vue`](./packages/vue) | 同一套组件的 Vue 版，支持 `v-model` 和插槽，需要 Vue 3.5 以上 |
| [`skills/kou-ui`](./skills/kou-ui) | 给 AI 编码工具用的设计规则，复制到你的技能目录就能用 |

## 主题

选好底框、内容区和主题色三个颜色，其余变量自动算出。

| 主题 | 底框和侧边栏 | 内容区 | 主题色 |
| :--- | :--- | :--- | :--- |
| 亮色 `kou-light`（默认） | `#111317` | `#ffffff` | `#b04c06` |
| 暗色 `kou-dark` | `#08090b` | `#17181c` | `#ee9550` |

除了默认的橙色，还有钢青、深蓝、亮蓝、绿、紫、红、黑 7 种主色，明暗两种模式都调好了。放一个 `<KouAccentPicker />` 就能让用户自己换。

## 使用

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

## 本地开发

```bash
git clone https://github.com/hikariming/kou_UI.git
cd kou_UI
pnpm install
pnpm build
pnpm dev         # http://127.0.0.1:4180
pnpm test
```

## License

[MIT](./LICENSE) © hikariming
