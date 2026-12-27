# @kou-ui/tokens

kou_UI 的主题引擎：给出底框、内容区和主题色三个颜色，算出整套 CSS 变量，亮色和暗色都可用。没有其他依赖，任何框架都能用。

*Three colours in, a full accessible set of CSS variables out.*

```bash
npm install @kou-ui/tokens
```

```ts
import "@kou-ui/tokens/styles.css";
import { applyThemeVariables } from "@kou-ui/tokens";

applyThemeVariables(document.documentElement, {
  sidebar: "#111317",
  canvas: "#ffffff",
  accent: "#b04c06"
});
```

组件请用 `@kou-ui/react` 或 `@kou-ui/vue`。

文档和示例：https://hikariming.github.io/kou_UI/

## License

[MIT](https://github.com/hikariming/kou_UI/blob/main/LICENSE) © hikariming
