# kou_UI

**给严肃工作用的界面。** 面向工业与企业后台的 React 组件库。

*React components and themes for industrial and enterprise software.*

[在线文档](https://hikariming.github.io/kou_UI/) · [通用后台](https://hikariming.github.io/kou_UI/admin/) · [产线调度台](https://hikariming.github.io/kou_UI/dispatch/) · [组件展示](https://hikariming.github.io/kou_UI/gallery/) · [MIT License](./LICENSE)

> npm 包还没有发布，目前请从源码使用。

## 设计理念

kou_UI 取京都的克制与柔和，取西泠印社方寸之间的章法，用在生产、财务、运维这些不能看错的地方。

- **一页一印**：像一幅字只盖一方印，每页只有一个实心主按钮，留给最重要的操作。
- **留白分区**：深色底框托住一张圆角的纸，内容用留白和细线分开，不堆卡片。
- **数字可靠**：数字用等宽字体逐位对齐，只有异常才加标记。

## 包

| 包名 | 说明 |
| :--- | :--- |
| [`@kou-ui/tokens`](./packages/tokens) | 主题变量和亮色、暗色两种模式，没有其他依赖，任何框架都能用 |
| [`@kou-ui/react`](./packages/react) | 布局、表单、表格和图表等 React 组件，支持 React 18 和 19 |
| [`skills/kou-ui`](./skills/kou-ui) | 给 AI 编码工具用的设计规则，复制到你的技能目录就能用 |

## 主题

选好底框、内容区和主题色三个颜色，其余变量自动算出。

| 主题 | 底框和侧边栏 | 内容区 | 主题色 |
| :--- | :--- | :--- | :--- |
| 亮色 `kou-light`（默认） | `#111317` | `#ffffff` | `#1f5573` |
| 暗色 `kou-dark` | `#08090b` | `#17181c` | `#5a9cc2` |

除了默认的钢青，还有深蓝、亮蓝、绿、紫、红、橙、黑 7 种主色，明暗两种模式都调好了。放一个 `<KouAccentPicker />` 就能让用户自己换。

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
          items: [{ id: "overview", label: "总览", icon: <Icon /> }],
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

**样式怎么引入：**

- 没用 Tailwind：引入 `@kou-ui/react/styles.css`，里面已经包含组件样式和主题变量。
- 用 Tailwind 4：不要引入上面的文件，在自己的 CSS 里这样写（`@source` 路径相对于这个 CSS 文件）：

```css
@import "tailwindcss";
@import "@kou-ui/tokens/styles.css";
@source "../node_modules/@kou-ui/react/dist";
```

### Vue 与 HTML

```ts
import "@kou-ui/tokens/styles.css";
import { applyThemeVariables } from "@kou-ui/tokens";

applyThemeVariables(document.documentElement, {
  sidebar: "#111317",
  canvas: "#ffffff",
  accent: "#1f5573"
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
