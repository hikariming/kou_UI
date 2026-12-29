# 更新日志

三个包 `@kou-ui/tokens`、`@kou-ui/react` 和 `@kou-ui/vue` 使用同一个版本号。1.0 之前接口还可能调整。

## [0.0.8] - 2026-12-28

这一版修复了 React 版输入框丢失附件的问题。Vue 版没有这个问题，只更新版本号。没有不兼容的改动。

### 修复

- React 版 `KouComposer` 先输入文字再选择文件时，文件会丢失。

## [0.0.7] - 2026-12-28

这一版加入了 6 个组件，现在共 49 类。React 版和 Vue 版改动相同，没有不兼容的改动。

### 新增

- 6 个组件，React 版和 Vue 版相同：
  - `KouTagInput` 标签输入，粘贴一列内容会自动拆开，格式不对的留在框里标红。
  - `KouMention` 提及，输入 @ 选择同事；`findMentions()` 从文字里找出提到了谁。
  - `KouCodeInput` 验证码输入，支持粘贴和手机短信自动填入。
  - `KouSplit` 可拖动分栏，也可以用方向键调整，双击恢复。
  - `KouCarousel` 轮播，不会自动播放。
  - `KouComment` 评论和回复。
- `KouSelect` 的选项新增 `icon`，可以在名称前放图标、头像或进度环。

## [0.0.6] - 2026-12-28

这一版加入了助手对话组件、Markdown 显示和 16 个常用组件。React 版和 Vue 版改动相同，没有不兼容的改动。

### 新增

- 助手对话组件，React 版和 Vue 版相同：
  - `KouComposer` 输入框，支持粘贴截图、拖入文件和停止回答，`compact` 可以收成一行。`pickers` 在发送按钮前放模型、思考强度等选择；文字上方、附件按钮旁、发送按钮前和输入框下方都可以放自己的内容。
  - `KouChat` 消息列表，自动跟到最新内容；往上翻看时不会被拉回底部，并显示“回到最新”按钮。
  - `KouChatMessage` 显示思考过程、处理过程、出处和附件，`KouChatAction` 在助手改数据前请人确认，`KouSuggestions` 列出推荐问题。
- `KouMarkdown`，从 `@kou-ui/react/markdown` 或 `@kou-ui/vue/markdown` 导入，不用时不会打包：
  - 显示表格、代码、任务列表、图片和 SVG，内容可以边生成边更新。代码块可以按语言换成你自己的组件，比如流程图和公式。
  - 内容里的 HTML 只显示成文字，危险链接会去掉。图片默认会从原地址加载，内容不可信时用 `allowImage` 限制来源。
- `KouSelect` 新增 `searchable` 搜索和 `quiet` 无边框样式，选项新增 `note` 说明。
- 组件不含模型接口，由你的项目决定。
- 16 个常用组件，React 版和 Vue 版相同：
  - 录入：`KouNumberInput` 数字输入框，`KouTimePicker` 时间选择，`KouMultiSelect` 可搜索的多选下拉框，`KouTreeSelect` 树选择，`KouTransfer` 穿梭框，`KouAutocomplete` 自动补全，`KouAnchor` 锚点导航。
  - 数据：`KouTree` 树，`KouList` 列表，`KouEmpty` 空状态，`KouSkeleton` 骨架屏，`KouImage` 可放大的图片，`KouWatermark` 水印。
  - 反馈：`KouToastProvider` 和 `useKouToast` 轻提示，`KouTooltip` 气泡提示，`KouPopconfirm` 气泡确认。
- `KouCopyButton` 复制按钮。

### 修复

- 触发按钮的高度变化时，弹层会跟着移动。

## [0.0.5] - 2026-12-28

这一版加入了行业图标。React 版和 Vue 版改动相同，没有不兼容的改动。

### 新增

- 50 个工业、项目管理和金融图标，从 `@kou-ui/react/icons` 或 `@kou-ui/vue/icons` 导入，只会打包你用到的图标。`seal` 属性让实心部分使用主色。
- `@kou-ui/tokens/icons` 提供图标数据、分组 `KOU_ICON_SETS` 和生成 SVG 文字的 `kouIconSvg()`，不用 React 和 Vue 也能用。
- `createKouIcon()` 可以把你自己画的图标做成同样的组件。

## [0.0.4] - 2026-12-28

组件自带的文字支持 20 种语言，默认仍是简体中文。React 版和 Vue 版改动相同。

### 新增

- `KouThemeProvider` 新增 `locale` 属性，语言从 `@kou-ui/react/locales` 或 `@kou-ui/vue/locales` 导入，只会打包你用到的语言。
- `useKouLocale()` 可以取到当前语言，以及文字、日期和数字的格式化方法。React 另有 `KouLocaleProvider`，Vue 另有 `provideKouLocale`，用来只换一部分页面的语言。
- `@kou-ui/tokens` 新增 `KouLocale` 类型和 `createTranslator`，单个语言可以按需加载，如 `@kou-ui/tokens/locales/ja`。
- 导出浮层组件 `KouPopup`。

### 改进

- 日历的月份、星期，图表的数字，表格的文字排序，都按当前语言显示。
- `KouThemeStudio` 里的“主题色”改称“主色”，和主色选择器一致。

## [0.0.3] - 2026-12-28

这一版可以换侧边栏颜色了。React 版和 Vue 版改动相同，没有不兼容的改动。

### 新增

- `KouAccentPicker` 新增 `sidebar` 属性，打开后可以同时选择侧边栏底色，有 8 种预设，也能自定义。
- `useKouTheme()` 新增 `sidebar` 和 `setSidebar`；`@kou-ui/tokens` 新增 `KOU_SIDEBARS`、`findSidebar` 和 `sidebarForMode`。

### 改进

- 切换亮色和暗色时，会保留选好的侧边栏颜色，之前会恢复成默认的黑色。

## [0.0.2] - 2026-12-28

这一版主要改进手机和平板上的使用体验。React 版和 Vue 版改动相同，没有不兼容的改动。

### 新增

- 抽屉 `KouDrawer` 新增 `tone` 属性。设为 `"tray"` 时使用和侧边栏一样的深色样式，适合放菜单。
- 表格 `KouDataTable` 内容过宽时，横向滚动会固定第一列，边缘渐隐，提示后面还有内容。
- 应用框架 `KouAppShell` 在小屏幕上的菜单里加了搜索入口。

### 改进

- 触屏上，按钮、开关、勾选框、单选、评分、滑块、标签页、分页和日历更容易点准。用鼠标时仍是原来的紧凑尺寸。
- 触屏上，输入框文字改为 16px，避免 iPhone 点进去时自动放大页面。
- 小屏幕上的菜单改为深色，和侧边栏一致。
- 抽屉打开时有滑入动效；系统设置了“减弱动态效果”时不播放。

## [0.0.1] - 2026-12-27

第一个公开版本。

### 包

- `@kou-ui/react`：React 组件，支持 React 18 和 19。
- `@kou-ui/vue`：Vue 组件，需要 Vue 3.5 及以上，和 React 版一一对应。
- `@kou-ui/tokens`：主题变量和样式，也可以不用框架单独使用。

### 内容

- 按钮、表单、表格、图表、导航、弹窗和应用框架等组件。
- 亮色和暗色两种模式，默认主色为橙色。
- 选好侧边栏、内容区和主色三个颜色，其余颜色自动算出。

[0.0.8]: https://github.com/hikariming/kou_UI/compare/v0.0.7...v0.0.8
[0.0.7]: https://github.com/hikariming/kou_UI/compare/v0.0.6...v0.0.7
[0.0.6]: https://github.com/hikariming/kou_UI/compare/v0.0.5...v0.0.6
[0.0.5]: https://github.com/hikariming/kou_UI/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/hikariming/kou_UI/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/hikariming/kou_UI/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/hikariming/kou_UI/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/hikariming/kou_UI/releases/tag/v0.0.1
