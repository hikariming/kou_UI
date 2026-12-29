import { useEffect, useRef, useState } from "react";
import { KouChat, KouChatAction, KouChatMessage, KouComposer, KouSuggestions, type KouDraft } from "@kou-ui/react";
import type { ComponentDocSpec, ComponentPropRow } from "./component-doc-types.js";

const row = (prop: string, description: string, type: string, defaultVal = "-"): ComponentPropRow => ({ prop, description, type, defaultVal });

function ChatDemo() {
  const [asked, setAsked] = useState<readonly KouDraft[]>([]);
  const [busy, setBusy] = useState(false);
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
  return (
    <div className="flex h-[520px] flex-col gap-3">
      <div className="min-h-0 flex-1">
        <KouChat busy={busy} status="正在查库存">
          <KouChatMessage from="user">铸件毛坯还够用几天？</KouChatMessage>
          <KouChatMessage
            from="assistant"
            steps={["查询库存", "查询近 30 天用量"]}
            sources={[{ name: "库存台账", note: "M-1003" }, { name: "领料记录" }]}
            sourceIndex={source}
            onSource={(index) => setSource(index === source ? undefined : index)}
          >
            <p>还剩 312 件，每天约用 40 件，够用 7 天。建议现在补货。</p>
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
      <KouComposer busy={busy} onSend={send} onStop={stop} />
    </div>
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
    whenToUse: ["页面里有 AI 助手或客服对话时。", "助手要改数据时，先用 KouChatAction 列出改动，由人确认。"],
    demos: [
      {
        id: "chat-demo",
        title: "一次完整的问答",
        description: "可以打字、粘贴截图或拖入文件。回答是示例。",
        tsxCode: `<KouChat busy={busy} status={step}>
  <KouChatMessage from="user">{question}</KouChatMessage>
  <KouChatMessage from="assistant" steps={steps} sources={sources} onSource={openSource}>
    <Markdown text={answer} />
    <KouChatAction title={action.title} result={action.result} onConfirm={run} onCancel={skip} />
  </KouChatMessage>
</KouChat>
<KouSuggestions items={questions} onPick={ask} />
<KouComposer busy={busy} onSend={({ text, files }) => ask(text, files)} onStop={stop} />`,
        render: () => <ChatDemo />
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
      row("KouComposer.compact", "收成一行", "boolean", "false"),
      row("KouChat.busy", "在末尾显示正在回答", "boolean", "false"),
      row("KouChat.status", "正在做什么", "string"),
      row("KouChatMessage.from", "谁说的", '"user" | "assistant"'),
      row("KouChatMessage.steps", "回答前做了什么，默认折叠", "readonly string[]"),
      row("KouChatMessage.sources", "出处，从 1 开始编号", "readonly KouChatSource[]"),
      row("KouChatMessage.onSource", "点出处时调用，序号从 0 开始", "(index: number) => void"),
      row("KouChatMessage.files", "附件或图片", "readonly KouChatFile[]"),
      row("KouChatAction.result", "处理结果，设置后不再显示按钮", "ReactNode")
    ],
    tokens: ["--accent-soft", "--accent-ink", "--rule-strong", "--panel-radius"]
  }
];
