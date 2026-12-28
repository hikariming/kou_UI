<div align="center">

<a href="https://hikariming.github.io/kou_UI/?lang=en"><img src="./.github/readme/demo.gif" alt="kou_UI demo: rescheduling after a machine breaks down, recovering a launch date after a delay" width="100%"></a>

**React and Vue components for industrial, project management and enterprise software**

<a href="https://www.npmjs.com/package/@kou-ui/react"><img src="https://img.shields.io/npm/v/%40kou-ui%2Freact?label=react&style=flat-square&labelColor=1a1c21&color=b04c06" alt="React package version"></a> <a href="https://www.npmjs.com/package/@kou-ui/vue"><img src="https://img.shields.io/npm/v/%40kou-ui%2Fvue?label=vue&style=flat-square&labelColor=1a1c21&color=b04c06" alt="Vue package version"></a> <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-b04c06?style=flat-square&labelColor=1a1c21&color=b04c06" alt="MIT license"></a>

[Documentation](https://hikariming.github.io/kou_UI/?lang=en) · [All components](https://hikariming.github.io/kou_UI/?lang=en#components/overview) · [Design](https://hikariming.github.io/kou_UI/?lang=en#design/values) · [Changelog](./CHANGELOG.md) · [简体中文](./README.md)

</div>

```bash
npm install @kou-ui/react   # React 18, 19
npm install @kou-ui/vue     # Vue 3.5 or later
```

The animation above is not a mockup. It is a real interface built with kou_UI, and you can [try it yourself](https://hikariming.github.io/kou_UI/?lang=en).

## Live demos

<table>
<tr>
<td width="50%"><a href="https://hikariming.github.io/kou_UI/dispatch/?lang=en"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/dispatch-dark.png"><img src="./.github/readme/dispatch-light.png" alt="Line dispatch" width="100%"></picture></a></td>
<td width="50%"><a href="https://hikariming.github.io/kou_UI/admin/?lang=en"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/admin-dark.png"><img src="./.github/readme/admin-light.png" alt="Analytics page of the admin console" width="100%"></picture></a></td>
</tr>
<tr>
<td><b><a href="https://hikariming.github.io/kou_UI/dispatch/?lang=en">Line dispatch</a></b><br>Drag to schedule, simulate a breakdown, preview plans, undo and replay</td>
<td><b><a href="https://hikariming.github.io/kou_UI/admin/?lang=en">Admin console</a></b><br>33 pages: dashboards, forms, lists, details and more</td>
</tr>
<tr>
<td><a href="https://hikariming.github.io/kou_UI/?lang=en"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/sample-dark.png"><img src="./.github/readme/sample-light.png" alt="Work order table, output chart and calendar" width="100%"></picture></a></td>
<td><a href="https://hikariming.github.io/kou_UI/gallery/?lang=en"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/gallery-dark.png"><img src="./.github/readme/gallery-light.png" alt="Component gallery" width="100%"></picture></a></td>
</tr>
<tr>
<td><b><a href="https://hikariming.github.io/kou_UI/?lang=en">Tables, charts and dates</a></b><br>Filter, sort, select and page, with digits that line up</td>
<td><b><a href="https://hikariming.github.io/kou_UI/gallery/?lang=en">Component gallery</a></b><br>Every component side by side, all of them working</td>
</tr>
</table>

## 27 kinds of components, for React and for Vue

<a href="https://hikariming.github.io/kou_UI/?lang=en#components/overview"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/components-dark.png"><img src="./.github/readme/components-light.png" alt="Illustrations of the 27 kinds of components" width="100%"></picture></a>

Each one has a running example with React and Vue code, and supports light mode, dark mode and touch screens. [Browse them all](https://hikariming.github.io/kou_UI/?lang=en#components/overview).

## 50 industry icons

<a href="https://hikariming.github.io/kou_UI/?lang=en#icons"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/icons-dark.png"><img src="./.github/readme/icons-light.png" alt="Icons for industry, project management and finance" width="100%"></picture></a>

Machine tools, Gantt charts, reconciliation: the icons that industrial, project and finance apps need and general icon sets rarely have. Cut corners and a single solid mark, like a seal on paper. [Search and copy](https://hikariming.github.io/kou_UI/?lang=en#icons).

```tsx
import { KouIconRobotArm } from "@kou-ui/react/icons";   // Vue: @kou-ui/vue/icons

<KouIconRobotArm size={24} seal />   // seal: accent color for the solid mark
```

Icons need a version after 0.0.4.

## Change a few colors and it is your product

<a href="https://hikariming.github.io/kou_UI/?lang=en#theme-lab"><img src="./.github/readme/themes.png" alt="One page in six color schemes" width="100%"></a>

Pick three colors for the sidebar, content area and accent. The rest are calculated, including readable text contrast. 8 accents and 8 sidebar colors are built in, tuned for light and dark mode.

```tsx
<KouAccentPicker />          // let people choose the accent
<KouAccentPicker sidebar />  // and the sidebar color
```

## 20 languages

The texts inside the components (paging, calendar, empty states and so on) come in 20 languages. The default is Simplified Chinese, so pass `en` for English. The website switches too: use the language icon at the bottom left.

```tsx
import { en } from "@kou-ui/react/locales";   // Vue: @kou-ui/vue/locales

<KouThemeProvider locale={en}>…</KouThemeProvider>
```

简体中文, 繁體中文, English, 日本語, 한국어, Deutsch, Français, Español, Português, Italiano, Nederlands, Polski, Čeština, Русский, Українська, Türkçe, Tiếng Việt, ไทย, Bahasa Indonesia, हिन्दी

## Where the design comes from

<a href="https://hikariming.github.io/kou_UI/?lang=en#design/values"><picture><source media="(prefers-color-scheme: dark)" srcset="./.github/readme/ideas-dark.png"><img src="./.github/readme/ideas-light.png" alt="Kyoto, the Xiling Seal Art Society and the shop floor become thin rules and white space, a single primary button and aligned digits" width="100%"></picture></a>

- **One seal per page**: a calligraphy scroll carries one seal, and a page has one solid button, for the action that matters most.
- **Space as structure**: a frame holds one rounded sheet. White space and thin rules divide it, not stacks of cards.
- **Numbers you can trust**: digits are monospaced and line up. Only exceptions are marked.

## Getting started

### React

```tsx
import "@kou-ui/react/styles.css";
import { KouAppShell, KouFocalMetric, KouThemeProvider, KouViewportHeader } from "@kou-ui/react";

export default function App() {
  return (
    <KouThemeProvider defaultTheme="kou-light">
      <KouAppShell
        sidebar={{
          brandName: "My console",
          items: [{ id: "overview", label: "Overview" }],
          activeId: "overview",
          onSelect: console.log
        }}
      >
        <KouViewportHeader
          title="Overview"
          primaryAction={{ label: "New work order", onClick: () => {} }}
        />
        <div style={{ padding: 32 }}>
          <KouFocalMetric
            caption="Overall equipment effectiveness"
            value="87.4%"
            verdict="On target"
            verdictTone="neutral"
            summary="Up 1.2 points from last month."
            specs={[
              { label: "Output today", value: "12,480 pcs" },
              { label: "Yield", value: "99.2%" }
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
<summary>Show the Vue example and how it differs from React</summary>

```vue
<script setup lang="ts">
import { ref } from "vue";
import "@kou-ui/vue/styles.css";
import { KouAppShell, KouDataTable, KouInput, KouThemeProvider, KouViewportHeader } from "@kou-ui/vue";

const page = ref("orders");
const keyword = ref("");
const items = [{ id: "orders", label: "Orders" }];
const columns = [
  { key: "code", header: "Order no." },
  { key: "amount", header: "Amount", align: "right" as const }
];
const rows = [{ code: "SO-1001", amount: "12,480" }];
</script>

<template>
  <KouThemeProvider>
    <KouAppShell :sidebar="{ brandName: 'My console', items, activeId: page }" @select="page = $event">
      <KouViewportHeader title="Orders" :primary-action="{ label: 'New order', onClick: () => {} }" />
      <div style="display: grid; gap: 16px; padding: 32px">
        <KouInput v-model="keyword" placeholder="Search order no." />
        <KouDataTable :columns="columns" :rows="rows" :get-row-key="(row) => row.code">
          <template #cell-code="{ row }"><b>{{ row.code }}</b></template>
        </KouDataTable>
      </div>
    </KouAppShell>
  </KouThemeProvider>
</template>
```

What differs from React:

| React | Vue |
| :--- | :--- |
| `value` + `onChange` | `v-model` |
| `open` + `onClose` | `v-model:open` |
| Callbacks such as `onSelect` | Events such as `@select` |
| Content props such as `footer` and `extra` | Slots of the same name, such as `#footer` |
| `icon={<Send />}` | `:icon="Send"` |
| `render` of a table column | `#cell-<column>` slot, or `render` |

</details>

### Styles

- Without Tailwind: import `@kou-ui/react/styles.css` or `@kou-ui/vue/styles.css`. It contains the component styles and theme variables.
- With Tailwind 4: do not import that file. Write this in your own CSS (the `@source` path is relative to that CSS file):

```css
@import "tailwindcss";
@import "@kou-ui/tokens/styles.css";
@source "../node_modules/@kou-ui/react/dist"; /* Vue: @kou-ui/vue/dist */
```

### Without a framework

```ts
import "@kou-ui/tokens/styles.css";
import { applyThemeVariables } from "@kou-ui/tokens";

applyThemeVariables(document.documentElement, {
  sidebar: "#111317",
  canvas: "#ffffff",
  accent: "#b04c06"
});
```

## Packages

| Package | What it is |
| :--- | :--- |
| [`@kou-ui/tokens`](./packages/tokens) | Theme variables with light and dark mode. No dependencies, works with any framework |
| [`@kou-ui/react`](./packages/react) | Layout, form, table and chart components for React 18 and 19 |
| [`@kou-ui/vue`](./packages/vue) | The same components for Vue 3.5 or later, with `v-model` and slots |
| [`skills/kou-ui`](./skills/kou-ui) | Design rules for AI coding tools. Copy it into your skills folder |

## Local development


```bash
git clone https://github.com/hikariming/kou_UI.git
cd kou_UI
pnpm install
pnpm build
pnpm dev         # http://127.0.0.1:4180
pnpm test
```

The current version is 0.0.4 and the API may still change. To contribute, start with the [contribution guide](./CONTRIBUTING.md) (Chinese).

## License

[MIT](./LICENSE) © hikariming
