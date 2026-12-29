import { useEffect, useRef, useState } from "react";
import { KouButton, KouChat, KouChatAction, KouChatMessage, KouCheckbox, KouComposer, KouCopyButton, KouSuggestions, type KouDraft } from "@kou-ui/react";
import { KouMarkdown } from "@kou-ui/react/markdown";
import type { ComponentDocSpec, ComponentPropRow } from "./component-doc-types.js";

const row = (prop: string, description: string, type: string, defaultVal = "-"): ComponentPropRow => ({ prop, description, type, defaultVal });

const ANSWER = [
  "还剩 **312 件**，够用 7 天，建议现在补货 [1]。",
  "",
  "| 物料 | 库存 | 每天用量 |",
  "| --- | ---: | ---: |",
  "| 铸件毛坯 | 312 | 40 |",
  "| 焊丝 | 86 | 5 |",
  "",
  "近 5 天的用量 [2]：",
  "",
  '<svg viewBox="0 0 320 96" fill="#b04c06"><rect x="8" y="40" width="48" height="48"/><rect x="72" y="28" width="48" height="60"/><rect x="136" y="46" width="48" height="42"/><rect x="200" y="20" width="48" height="68"/><rect x="264" y="34" width="48" height="54"/></svg>'
].join("\n");
const MODELS = [
  { value: "standard", label: "标准模型", note: "适合大多数问题" },
  { value: "fast", label: "快速模型", note: "回答更快，适合简单查询" }
];
const EFFORTS = [
  { value: "low", label: "少思考" },
  { value: "medium", label: "适中" },
  { value: "high", label: "多思考", note: "更慢，适合分析原因" }
];

function ChatDemo() {
  const [asked, setAsked] = useState<readonly KouDraft[]>([]);
  const [busy, setBusy] = useState(false);
  const [model, setModel] = useState("standard");
  const [effort, setEffort] = useState("medium");
  const [source, setSource] = useState<number>();
  const [result, setResult] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const send = (draft: KouDraft) => {
    setAsked((list) => [...list, draft]);
    setBusy(true);
    timer.current = setTimeout(() => setBusy(false), 1500);
  };
  const stop = () => {
    clearTimeout(timer.current);
    setBusy(false);
  };
  const openSource = (index: number) => setSource(index === source ? undefined : index);
  return (
    <div className="flex h-[640px] flex-col gap-3">
      <div className="min-h-0 flex-1">
        <KouChat busy={busy} status="正在查库存">
          <KouChatMessage from="user">铸件毛坯还够用几天？</KouChatMessage>
          <KouChatMessage
            from="assistant"
            thoughts="先查现有库存，再用近 30 天的平均用量估算。"
            steps={["查询库存", "查询近 30 天用量"]}
            sources={[{ name: "库存台账", note: "M-1003" }, { name: "领料记录" }]}
            sourceIndex={source}
            onSource={openSource}
            actions={<KouCopyButton text={ANSWER} />}
          >
            <KouMarkdown text={ANSWER} onSource={openSource} />
            <KouChatAction title="新建采购申请" result={result} onConfirm={() => setResult("已新建采购申请")} onCancel={() => setResult("已取消")}>
              铸件毛坯，400 件
            </KouChatAction>
          </KouChatMessage>
          {asked.map((draft, idx) => (
            <div key={idx} className="space-y-6">
              <KouChatMessage from="user" files={draft.files.map((file) => ({ name: file.name }))}>{draft.text}</KouChatMessage>
              {busy && idx === asked.length - 1 ? null : <KouChatMessage from="assistant">这是示例回答。</KouChatMessage>}
            </div>
          ))}
        </KouChat>
      </div>
      <KouSuggestions items={["哪些物料快用完了？", "今天有哪些设备停机？"]} onPick={(text) => busy || send({ text, files: [] })} />
      <KouComposer
        busy={busy}
        onSend={send}
        onStop={stop}
        pickers={[
          { id: "model", label: "模型", value: model, options: MODELS, onChange: setModel },
          { id: "effort", label: "思考强度", value: effort, options: EFFORTS, onChange: setEffort }
        ]}
        footer="回答可能有误，重要数据请核对出处。"
      />
    </div>
  );
}

function SlotDemo() {
  const [text, setText] = useState("");
  const [web, setWeb] = useState(false);
  return (
    <KouComposer
      text={text}
      onTextChange={setText}
      onSend={() => setText("")}
      header="正在看：1 号机器人停机"
      actions={<KouCheckbox checked={web} onChange={setWeb} label="查手册" className="px-2" />}
    >
      <KouButton size="sm" variant="ghost" onClick={() => setText("分析停机原因，并给出处理步骤。")}>插入模板</KouButton>
    </KouComposer>
  );
}

export const CHAT_COMPONENT_DOCS: readonly ComponentDocSpec[] = [
  {
    id: "chat",
    category: "组合组件",
    name: "助手对话",
    enName: "KouChat",
    summary: "提问、附件、出处，以及操作前的确认。",
    importStatement: 'import { KouChat, KouChatAction, KouChatMessage, KouComposer, KouSuggestions } from "@kou-ui/react";',
    whenToUse: ["页面里有 AI 助手或客服对话时。", "回答里有表格、代码或图片时，用 KouMarkdown 显示。", "助手要改数据时，先用 KouChatAction 列出改动，由人确认。"],
    demos: [
      {
        id: "chat-demo",
        title: "一次完整的问答",
        description: "可以打字、粘贴截图或拖入文件。回答是示例。",
        tsxCode: `<KouChat busy={busy} status={step}>
  <KouChatMessage from="user">{question}</KouChatMessage>
  <KouChatMessage from="assistant" steps={steps} sources={sources} onSource={openSource}>
    <KouMarkdown text={answer} onSource={openSource} />
    <KouChatAction title={action.title} result={action.result} onConfirm={run} onCancel={skip} />
  </KouChatMessage>
</KouChat>
<KouSuggestions items={questions} onPick={ask} />
<KouComposer
  busy={busy}
  onSend={({ text, files }) => ask(text, files)}
  onStop={stop}
  pickers={[
    { id: "model", label: "模型", value: model, options: models, onChange: setModel },
    { id: "effort", label: "思考强度", value: effort, options: efforts, onChange: setEffort }
  ]}
  footer="回答可能有误，重要数据请核对出处。"
/>`,
        render: () => <ChatDemo />
      },
      {
        id: "chat-slots",
        title: "加入自己的内容",
        description: "文字上方、附件按钮旁、发送按钮前和输入框下方都可以放自己的内容。",
        tsxCode: `<KouComposer
  text={text}
  onTextChange={setText}
  onSend={send}
  header="正在看：1 号机器人停机"
  actions={<KouCheckbox checked={web} onChange={setWeb} label="查手册" />}
>
  <KouButton size="sm" variant="ghost" onClick={() => setText(template)}>插入模板</KouButton>
</KouComposer>`,
        render: () => <SlotDemo />
      },
      {
        id: "chat-compact",
        title: "收成一行",
        description: "对话不是页面重点时使用，比如首页底部。",
        tsxCode: `<KouComposer compact onSend={openAssistant} />`,
        render: () => <KouComposer compact onSend={() => {}} />
      }
    ],
    props: [
      row("KouComposer.onSend", "按回车或点发送时调用", "(draft: { text: string; files: readonly File[] }) => void"),
      row("KouComposer.busy", "正在回答，暂时不能发送", "boolean", "false"),
      row("KouComposer.onStop", "设置后，回答时显示停止按钮", "() => void"),
      row("KouComposer.attach", "是否允许添加文件", "boolean", "true"),
      row("KouComposer.maxFiles", "最多几个文件", "number", "10"),
      row("KouComposer.pickers", "发送按钮前的选择项，比如模型和思考强度", "readonly KouComposerPicker[]"),
      row("KouComposer.text", "输入框里的文字，需要由你设置时使用", "string"),
      row("KouComposer.header", "文字上方的内容", "ReactNode"),
      row("KouComposer.children", "附件按钮旁的内容", "ReactNode"),
      row("KouComposer.actions", "发送按钮前的内容", "ReactNode"),
      row("KouComposer.footer", "输入框下方的内容", "ReactNode"),
      row("KouComposer.compact", "收成一行", "boolean", "false"),
      row("KouChat.busy", "在末尾显示正在回答", "boolean", "false"),
      row("KouChat.status", "正在做什么", "string"),
      row("KouChatMessage.from", "谁说的", '"user" | "assistant"'),
      row("KouChatMessage.thoughts", "模型的思考过程，默认折叠", "ReactNode"),
      row("KouChatMessage.actions", "消息下方的小按钮", "ReactNode"),
      row("KouChatMessage.steps", "回答前做了什么，默认折叠", "readonly string[]"),
      row("KouChatMessage.sources", "出处，从 1 开始编号", "readonly KouChatSource[]"),
      row("KouChatMessage.onSource", "点出处时调用，序号从 0 开始", "(index: number) => void"),
      row("KouChatMessage.files", "附件或图片", "readonly KouChatFile[]"),
      row("KouChatAction.result", "处理结果，设置后不再显示按钮", "ReactNode")
    ],
    tokens: ["--accent-soft", "--accent-ink", "--rule-strong", "--panel-radius"]
  }
];
