import type { ComponentPropRow } from "./component-doc-types.js";

type Change = Partial<ComponentPropRow> | null;

const model = (type: string, description?: string): Change => ({ prop: "v-model", type, ...(description ? { description } : {}) });
const slot = (name: string): Change => ({ prop: `#${name}`, type: "插槽", defaultVal: "-" });
const event = (name: string, type: string, description?: string): Change => ({ prop: `@${name}`, type, ...(description ? { description } : {}) });

/** Where Vue differs from the React table; null removes the row. */
const CHANGES: Readonly<Record<string, Readonly<Record<string, Change>>>> = {
  button: { icon: { type: "组件、文字或 #icon 插槽" } },
  "app-shell": {
    sidebar: { type: "KouSidebarOptions" },
    "sidebar.footer": slot("sidebarFooter"),
    "sidebar.onOpenCommand": event("open-command", "()", "点击侧边栏搜索时触发，监听后才显示搜索框"),
    topBar: slot("topBar"),
    mobileActions: slot("mobileActions")
  },
  "focal-metric": { summary: { type: "string 或默认插槽" } },
  input: {
    leadingIcon: slot("leading"),
    trailingSlot: slot("trailing"),
    "...InputHTMLAttributes": { prop: "其他属性", type: "原生 input 属性" }
  },
  segmented: { value: model("T"), onChange: null },
  "command-dialog": { open: { prop: "v-model:open" }, onOpenChange: event("select", "(item: KouCommandItem)", "选中一条命令时触发") },
  "data-table": {
    columns: { description: "列定义。render 可省略，默认显示 row[key]" },
    onSelectRow: event("select-row", "(row: Row)"),
    checkedKeys: { prop: "v-model:checked-keys", description: "已勾选行的标识，设置后显示勾选列" },
    onCheckedChange: { prop: "#cell-列名", description: "自定义一列的内容，参数是 { row }", type: "插槽" }
  },
  forensics: { onCopyPrompt: event("copy-prompt", "(item)") },
  chat: {
    "KouComposer.onSend": { prop: "KouComposer @send", type: "(draft: { text: string; files: readonly File[] })" },
    "KouComposer.onStop": { prop: "KouComposer @stop", description: "监听后，回答时显示停止按钮", type: "()" },
    "KouComposer.pickers": { description: "发送按钮前的选择项。选择后触发 @pick，参数是 id 和值" },
    "KouComposer.text": { prop: "KouComposer v-model:text" },
    "KouComposer.header": { prop: "KouComposer #header", type: "插槽" },
    "KouComposer.children": { prop: "KouComposer 默认插槽", type: "插槽" },
    "KouComposer.actions": { prop: "KouComposer #actions", type: "插槽" },
    "KouComposer.footer": { prop: "KouComposer #footer", type: "插槽" },
    "KouChatMessage.thoughts": { prop: "KouChatMessage #thoughts", type: "插槽" },
    "KouChatMessage.actions": { prop: "KouChatMessage #actions", type: "插槽" },
    "KouChatMessage.onSource": { prop: "KouChatMessage @source", type: "(index: number)" },
    "KouChatAction.result": { type: "string" }
  },
  "number-input": { value: model("number | null"), onChange: null },
  "time-picker": { value: model("string"), onChange: null },
  "multi-select": { value: model("readonly string[]"), onChange: null },
  "tree-select": { value: model("string"), onChange: null },
  transfer: { value: model("readonly string[]"), onChange: null },
  tree: { onSelect: event("select", "(id: string)", "选中时触发，不监听就不能选中"), checked: { prop: "v-model:checked" }, onCheck: null },
  list: {
    onSelect: event("select", "(item: Item)", "点一行时触发，不监听就不能点"),
    actions: { prop: "#actions", type: "插槽" },
    empty: slot("empty"),
    onMore: event("more", "()", "监听后显示“加载更多”")
  },
  empty: { "KouEmpty.text": { type: "string" }, "KouEmpty.children": { prop: "KouEmpty 默认插槽", type: "插槽" } },
  tooltip: { "KouPopconfirm.text": { type: "string" }, "KouPopconfirm.onConfirm": { prop: "KouPopconfirm @confirm", description: "确认后触发，返回 Promise 时显示加载" } },
  "tag-input": { value: model("readonly string[]"), onChange: null },
  mention: { value: model("string"), onChange: null },
  "code-input": { value: model("string"), onChange: null, onComplete: event("complete", "(code: string)", "填满时触发") },
  split: { "first / second": { prop: "#first / #second", type: "插槽" }, size: { prop: "v-model:size" }, onSizeChange: null },
  carousel: { children: { prop: "默认插槽", type: "插槽" } },
  comment: { note: { type: "string" }, children: { prop: "默认插槽", type: "插槽" }, actions: { prop: "#actions", type: "插槽" }, replies: { prop: "#replies", type: "插槽" } },
  markdown: {
    blocks: { prop: "#语言名", type: "插槽 { text, complete }" },
    onSource: event("source", "(index: number)", "监听后 [1] 可以点击，序号从 0 开始")
  },
  autocomplete: { value: model("string"), onChange: null, onPick: event("pick", "(option: KouSelectOption)", "选中一条建议时触发") },
  watermark: { children: { prop: "默认插槽", type: "插槽" } },
  menu: { onSelect: event("select", "(id: string)") },
  choice: {
    "KouSlider.value": { prop: "KouSlider v-model" },
    "KouUpload.onFiles": { prop: "KouUpload @files", type: "(files: readonly File[])" }
  },
  overlay: { "KouModal.open": { prop: "KouModal v-model:open" }, "KouModal.onClose": { prop: "KouModal #footer", description: "底部按钮", type: "插槽" } },
  card: {
    "KouCard.title": { type: "string 或 #title 插槽" },
    "KouCard.extra": { prop: "KouCard #extra", type: "插槽" },
    "KouCard.footer": { prop: "KouCard #footer", type: "插槽" }
  },
  feedback: { "KouAlert.onClose": { prop: "KouAlert @close", description: "监听后显示关闭按钮", type: "()" } },
  form: { "KouSelect.onChange": { prop: "KouSelect v-model", description: "当前选中的值", type: "string" } },
  "date-picker": {
    "KouDatePicker.value": { prop: "KouDatePicker v-model" },
    "KouDateRangePicker.value": { prop: "KouDateRangePicker v-model", description: "开始和结束日期，两天都选好才更新" },
    onChange: null
  },
  tabs: { value: model("T"), onChange: null },
  pagination: { page: { prop: "v-model:page" }, onChange: null },
  drawer: { open: { prop: "v-model:open" }, onClose: null, footer: slot("footer") }
};

export function vueProps(id: string, rows: readonly ComponentPropRow[]): readonly ComponentPropRow[] {
  const changes = CHANGES[id] ?? {};
  return rows.flatMap((row) => {
    const change = changes[row.prop];
    return change === null ? [] : [{ ...row, ...change }];
  });
}
