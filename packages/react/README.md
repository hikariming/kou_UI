# @kou-ui/react

面向工业、项目管理和企业后台的 React 组件库，支持 React 18 和 19。

*React components for industrial and enterprise software.*

```bash
npm install @kou-ui/react
```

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

用 Tailwind 4 的项目不要引入上面的样式文件，在自己的 CSS 里写：

```css
@import "tailwindcss";
@import "@kou-ui/tokens/styles.css";
@source "../node_modules/@kou-ui/react/dist";
```

组件自带的文字支持 20 种语言，默认是简体中文 / *built-in texts come in 20 languages, Simplified Chinese by default*：

```tsx
import { en } from "@kou-ui/react/locales";

<KouThemeProvider locale={en}>…</KouThemeProvider>
```

文档和示例：https://hikariming.github.io/kou_UI/

50 icons for industry, project management and finance ([browse them](https://hikariming.github.io/kou_UI/?lang=en#icons)). `seal` colours the solid mark with the accent:

```tsx
import { KouIconRobotArm } from "@kou-ui/react/icons";

<KouIconRobotArm size={24} seal />
```

## License

[MIT](https://github.com/hikariming/kou_UI/blob/main/LICENSE) © hikariming
