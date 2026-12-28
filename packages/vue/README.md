# @kou-ui/vue

面向工业、项目管理和企业后台的 Vue 3 组件库，需要 Vue 3.5 以上。

*Vue 3 components for industrial and enterprise software.*

```bash
npm install @kou-ui/vue
```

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

图标可以直接传组件，例如 [`@lucide/vue`](https://lucide.dev)：`:icon="Send"`。

和 React 版用法不同的地方：

| React | Vue |
| :--- | :--- |
| `value` + `onChange` | `v-model` |
| `open` + `onClose` | `v-model:open` |
| `onSelect` 等回调 | `@select` 等事件 |
| `footer`、`extra` 等传入的内容 | 同名插槽，如 `#footer` |
| `icon={<Send />}` | `:icon="Send"` |
| 表格列的 `render` | `#cell-列名` 插槽，或 `render` |

用 Tailwind 4 的项目不要引入上面的样式文件，在自己的 CSS 里写：

```css
@import "tailwindcss";
@import "@kou-ui/tokens/styles.css";
@source "../node_modules/@kou-ui/vue/dist";
```

组件自带的文字支持 20 种语言，默认是简体中文 / *built-in texts come in 20 languages, Simplified Chinese by default*：

```tsx
import { en } from "@kou-ui/vue/locales";

<KouThemeProvider :locale="en">…</KouThemeProvider>
```

文档和示例：https://hikariming.github.io/kou_UI/

50 icons for industry, project management and finance ([browse them](https://hikariming.github.io/kou_UI/?lang=en#icons)). `seal` colours the solid mark with the accent:

```vue
<script setup lang="ts">
import { KouIconRobotArm } from "@kou-ui/vue/icons";
</script>

<template>
  <KouIconRobotArm :size="24" seal />
</template>
```

## License

[MIT](https://github.com/hikariming/kou_UI/blob/main/LICENSE) © hikariming
