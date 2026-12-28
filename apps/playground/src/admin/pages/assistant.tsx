import { useEffect, useRef, useState } from "react";
import { ArrowUp, Plus, Trash2 } from "lucide-react";
import { KouAvatar, KouBrandMark, KouButton } from "@kou-ui/react";
import { USER_NAME } from "../shared.js";

interface Chat { id: number; title: string; group: "今天" | "昨天" | "更早"; messages: readonly { mine: boolean; text: string }[] }

const REPLY = "这里是界面示例，没有连接 AI 模型。接入你自己的接口后，回答会显示在这个位置。";
const INITIAL_CHATS: readonly Chat[] = [
  { id: 1, title: "新对话", group: "今天", messages: [] },
  { id: 2, title: "表单怎样校验", group: "今天", messages: [{ mine: true, text: "表单怎样校验？" }, { mine: false, text: REPLY }] },
  { id: 3, title: "怎样切换暗色模式", group: "昨天", messages: [{ mine: true, text: "怎样切换暗色模式？" }, { mine: false, text: REPLY }] },
  { id: 4, title: "图表用什么颜色", group: "更早", messages: [{ mine: true, text: "图表用什么颜色？" }, { mine: false, text: REPLY }] }
];
const PROMPTS = ["帮我写一份周报", "解释这张图表", "给表单加上校验"];

export function AssistantPage() {
  const [chats, setChats] = useState(INITIAL_CHATS);
  const [activeId, setActiveId] = useState(1);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const active = chats.find((chat) => chat.id === activeId) ?? chats[0];

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  useEffect(() => {
    if (active.messages.length > 0) endRef.current?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const append = (id: number, mine: boolean, text: string) =>
    setChats((prev) => prev.map((chat) => chat.id === id ? { ...chat, title: chat.messages.length === 0 ? text.slice(0, 16) : chat.title, messages: [...chat.messages, { mine, text }] } : chat));
  const send = (text: string) => {
    if (!text.trim()) return;
    const id = active.id;
    append(id, true, text.trim());
    setDraft("");
    timers.current.push(window.setTimeout(() => append(id, false, REPLY), 600));
  };
  const create = () => {
    const id = Date.now();
    setChats((prev) => [{ id, title: "新对话", group: "今天", messages: [] }, ...prev]);
    setActiveId(id);
  };
  const remove = (id: number) => {
    const rest = chats.filter((chat) => chat.id !== id);
    setChats(rest);
    if (id === activeId) setActiveId(rest[0].id);
  };

  const composer = (
    <form className="kou-input p-3" onSubmit={(e) => { e.preventDefault(); send(draft); }}>
      <textarea
        aria-label="输入消息"
        rows={2}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send(draft);
          }
        }}
        placeholder="输入消息，按 Enter 发送"
        className="block w-full resize-none bg-transparent outline-none text-sm"
      />
      <div className="flex justify-end">
        <button type="submit" aria-label="发送" disabled={!draft.trim()} className="kou-btn-primary kou-touch w-8 h-8 !rounded-full flex items-center justify-center cursor-pointer disabled:opacity-45"><ArrowUp size={16} /></button>
      </div>
    </form>
  );

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold">AI 助手</h1>
      <div className="kou-card flex overflow-hidden h-[calc(100dvh-210px)] min-h-[480px]">
        <aside className="hidden md:block w-60 shrink-0 p-3 overflow-y-auto text-[13px]" style={{ borderRight: "1px solid var(--rule)" }}>
          <KouButton className="w-full" icon={<Plus size={14} />} onClick={create}>新建对话</KouButton>
          {(["今天", "昨天", "更早"] as const).map((group) => {
            const list = chats.filter((chat) => chat.group === group);
            return list.length === 0 ? null : (
              <div key={group}>
                <div className="px-3 pt-5 pb-1.5 text-xs" style={{ color: "var(--ink-3)" }}>{group}</div>
                {list.map((chat) => (
                  <div key={chat.id} className="kou-menu-item group flex items-center" aria-current={chat.id === active.id ? "page" : undefined}>
                    <button type="button" onClick={() => setActiveId(chat.id)} className="flex-1 min-w-0 h-9 pl-3 text-left truncate cursor-pointer">{chat.title}</button>
                    {chats.length > 1 ? <button type="button" aria-label={`删除对话“${chat.title}”`} onClick={() => remove(chat.id)} className="px-2.5 h-9 opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"><Trash2 size={13} /></button> : null}
                  </div>
                ))}
              </div>
            );
          })}
        </aside>
        <div className="flex-1 min-w-0 flex flex-col">
          {active.messages.length === 0 ? (
            <div className="flex-1 flex flex-col justify-center gap-6 px-5 w-full max-w-2xl mx-auto">
              <div className="text-center">
                <span className="inline-block pb-3" style={{ color: "var(--accent)" }}><KouBrandMark size={40} /></span>
                <h2 className="text-2xl font-semibold">有什么可以帮你？</h2>
              </div>
              {composer}
              <div className="flex flex-wrap justify-center gap-2">{PROMPTS.map((text) => <KouButton key={text} size="sm" onClick={() => send(text)}>{text}</KouButton>)}</div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto px-5 py-6" aria-live="polite">
                <div className="max-w-2xl mx-auto space-y-6 text-sm leading-relaxed">
                  {active.messages.map((m, i) => (
                    <div key={i} className={`flex gap-3 ${m.mine ? "flex-row-reverse" : ""}`}>
                      <KouAvatar name={m.mine ? USER_NAME : "AI"} size={30} />
                      <div className="max-w-[80%] px-4 py-2.5" style={{ borderRadius: "var(--panel-radius)", backgroundColor: m.mine ? "var(--accent-soft)" : "var(--vp-well)" }}>{m.text}</div>
                    </div>
                  ))}
                  <div ref={endRef} />
                </div>
              </div>
              <div className="px-5 pb-5 w-full max-w-2xl mx-auto">{composer}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
