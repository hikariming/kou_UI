import { useState } from "react";
import { ChevronLeft, ChevronRight, File, FileImage, FileText, Folder } from "lucide-react";
import {
  KouAvatar,
  KouButton,
  KouCard,
  KouField,
  KouInput,
  KouModal,
  KouTabs,
  KouUpload
} from "@kou-ui/react";
import { CalendarMobile, type CalendarEvent } from "./calendar-mobile.js";
import { DemoPage, matches, PEOPLE, SearchBox, TODAY, useNotify } from "../shared.js";
import { monthTitle, weekdayNames } from "../../i18n/dates.js";

const pad = (n: number) => String(n).padStart(2, "0");
const INITIAL_EVENTS: readonly CalendarEvent[] = [
  { date: "2026-12-03", title: "设计评审" },
  { date: "2026-12-10", title: "版本发布" },
  { date: "2026-12-16", title: "用户访谈" },
  { date: "2026-12-26", title: "周会" },
  { date: "2026-12-26", title: "走查首页" },
  { date: "2026-12-31", title: "年终总结" },
  { date: "2027-01-05", title: "新年启动会" }
];

const dateOf = (year: number, index: number, day: number) => `${year}-${pad(index + 1)}-${pad(day)}`;

export function CalendarPage() {
  const [month, setMonth] = useState({ year: 2026, index: 11 });
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [picked, setPicked] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [day, setDay] = useState(TODAY);
  const lead = (new Date(month.year, month.index, 1).getDay() + 6) % 7;
  const count = new Date(month.year, month.index + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((lead + count) / 7) * 7 }, (_, i) => (i >= lead && i < lead + count ? i - lead + 1 : null));
  const shift = (step: number) => {
    const next = new Date(month.year, month.index + step, 1);
    setMonth({ year: next.getFullYear(), index: next.getMonth() });
    setDay(dateOf(next.getFullYear(), next.getMonth(), 1));
  };
  const add = () => {
    if (!picked || !title.trim()) return;
    setEvents((prev) => [...prev, { date: picked, title: title.trim() }]);
    setTitle("");
    setPicked(null);
  };

  return (
    <DemoPage title="日历" description="点一天查看或添加日程。">
      <KouCard
        title={<span className="kou-tabular">{monthTitle(month.year, month.index)}</span>}
        extra={
          <div className="flex gap-1">
            <KouButton size="sm" aria-label="上个月" icon={<ChevronLeft size={14} />} onClick={() => shift(-1)} />
            <KouButton size="sm" onClick={() => { setMonth({ year: 2026, index: 11 }); setDay(TODAY); }}>今天</KouButton>
            <KouButton size="sm" aria-label="下个月" icon={<ChevronRight size={14} />} onClick={() => shift(1)} />
          </div>
        }
       
      >
        <CalendarMobile
          dates={cells.map((n) => (n === null ? null : dateOf(month.year, month.index, n)))}
          events={events}
          selected={day}
          onSelect={setDay}
          onAdd={() => { setTitle(""); setPicked(day); }}
        />
        <div className="hidden sm:block overflow-x-auto">
          <div className="min-w-[640px] grid grid-cols-7 text-[13px]">
            {weekdayNames().map((day, i) => <div key={i} className="py-2.5 text-center" style={{ color: "var(--ink-2)" }}>{day}</div>)}
            {cells.map((day, i) => {
              if (day === null) return <div key={i} style={{ borderTop: "1px solid var(--rule)", backgroundColor: "var(--vp-well)" }} />;
              const date = dateOf(month.year, month.index, day);
              const today = date === TODAY;
              return (
                <button key={i} type="button" aria-label={`${date} 添加日程`} onClick={() => { setTitle(""); setPicked(date); }} className="h-28 p-2 flex flex-col items-start gap-1 text-left cursor-pointer hover:bg-[var(--vp-hover)]" style={{ borderTop: "1px solid var(--rule)", borderLeft: i % 7 ? "1px solid var(--rule)" : undefined }}>
                  <span className="w-6 h-6 rounded-full flex items-center justify-center kou-tabular" style={today ? { backgroundColor: "var(--accent)", color: "var(--accent-fg)", fontWeight: 600 } : undefined}>{day}</span>
                  {events.filter((e) => e.date === date).slice(0, 2).map((e, idx) => (
                    <span key={idx} className="w-full px-1.5 py-0.5 text-xs truncate" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-ink)", borderRadius: "var(--chip-radius)" }}>{e.title}</span>
                  ))}
                </button>
              );
            })}
          </div>
        </div>
      </KouCard>
      <KouModal open={picked !== null} onClose={() => setPicked(null)} title={picked ?? ""} footer={<KouButton variant="primary" disabled={!title.trim()} onClick={add}>添加</KouButton>}>
        <div className="space-y-4">
          {events.some((e) => e.date === picked) ? <ul className="list-disc list-inside">{events.filter((e) => e.date === picked).map((e, i) => <li key={i}>{e.title}</li>)}</ul> : null}
          <KouField label="新日程"><KouInput autoFocus value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") add(); }} /></KouField>
        </div>
      </KouModal>
    </DemoPage>
  );
}

interface FileItem { name: string; folder: string; size: string; date: string }
const FOLDERS = ["设计稿", "文档", "图片"];
const INITIAL_FILES: readonly FileItem[] = [
  { name: "首页第三稿.fig", folder: "设计稿", size: "18.6 MB", date: "12-24" },
  { name: "图标库.fig", folder: "设计稿", size: "6.2 MB", date: "12-20" },
  { name: "使用说明.pdf", folder: "文档", size: "2.4 MB", date: "12-18" },
  { name: "会议记录.docx", folder: "文档", size: "0.3 MB", date: "12-22" },
  { name: "封面.png", folder: "图片", size: "1.1 MB", date: "12-15" },
  { name: "团队合影.jpg", folder: "图片", size: "4.8 MB", date: "12-02" }
];

export function FilesPage() {
  const notify = useNotify();
  const [files, setFiles] = useState(INITIAL_FILES);
  const [folder, setFolder] = useState("全部");
  const [query, setQuery] = useState("");
  const shown = files.filter((f) => (folder === "全部" || f.folder === folder) && matches(query, f.name));
  return (
    <DemoPage title="文件">
      <div className="grid grid-cols-1 xl:grid-cols-[220px_minmax(0,1fr)] gap-x-10 gap-y-8 items-start">
        <KouCard>
          <nav aria-label="文件夹" className="flex xl:flex-col gap-1 overflow-x-auto text-[13px]">
            {["全部", ...FOLDERS].map((name) => (
              <button key={name} type="button" aria-current={name === folder ? "page" : undefined} onClick={() => setFolder(name)} className="kou-menu-item px-3 h-9 flex items-center gap-2.5 whitespace-nowrap cursor-pointer">
                <Folder size={15} />{name}<span className="ml-auto pl-3 kou-tabular">{files.filter((f) => name === "全部" || f.folder === name).length}</span>
              </button>
            ))}
          </nav>
        </KouCard>
        <KouCard title={folder} extra={<SearchBox value={query} onChange={setQuery} placeholder="搜索文件" className="w-48" />}>
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-5 gap-4">
              {shown.map((f, i) => (
                <div key={`${f.name}-${i}`} className="kou-well p-4 text-[13px] min-w-0">
                  <span style={{ color: "var(--accent-ink)" }}>{/\.(png|jpe?g|gif|webp)$/i.test(f.name) ? <FileImage size={30} strokeWidth={1.4} /> : /\.(pdf|docx?|txt|md)$/i.test(f.name) ? <FileText size={30} strokeWidth={1.4} /> : <File size={30} strokeWidth={1.4} />}</span>
                  <div className="pt-4 truncate font-medium" title={f.name}>{f.name}</div>
                  <div className="text-xs kou-tabular" style={{ color: "var(--ink-3)" }}>{f.size} · {f.date}</div>
                </div>
              ))}
            </div>
            {shown.length === 0 ? <p className="text-center text-[13px]">没有找到文件</p> : null}
            <KouUpload
              multiple
              hint="只会显示在列表里，不会真的上传"
              onFiles={(list) => {
                setFiles((prev) => [...list.map((f) => ({ name: f.name, folder: folder === "全部" ? "文档" : folder, size: `${(f.size / 1048576).toFixed(1)} MB`, date: "12-26" })), ...prev]);
                notify(`已添加 ${list.length} 个文件`);
              }}
            />
          </div>
        </KouCard>
      </div>
    </DemoPage>
  );
}

export function MessagesPage() {
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [messages, setMessages] = useState(() =>
    ["评论了你的文档", "把任务指派给你", "邀请你加入项目", "提到了你", "完成了你创建的任务", "更新了会议时间", "分享了一个文件"].map((text, i) => ({ id: i, from: PEOPLE[(i + 1) % PEOPLE.length], text, time: ["5 分钟前", "1 小时前", "3 小时前", "昨天", "昨天", "周二", "周一"][i], unread: i < 3 }))
  );
  const unread = messages.filter((m) => m.unread).length;
  const shown = messages.filter((m) => tab === "all" || m.unread);
  return (
    <DemoPage title="消息通知" actions={<KouButton disabled={unread === 0} onClick={() => setMessages((prev) => prev.map((m) => ({ ...m, unread: false })))}>全部标为已读</KouButton>}>
      <KouCard>
        <div><KouTabs value={tab} onChange={setTab} items={[{ value: "all", label: "全部", count: messages.length }, { value: "unread", label: "未读", count: unread }]} /></div>
        {shown.map((m) => (
          <button key={m.id} type="button" onClick={() => setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, unread: false } : x)))} className="w-full px-5 py-4 flex items-center gap-4 text-left text-[13px] cursor-pointer hover:bg-[var(--vp-hover)]" style={{ borderBottom: "1px solid var(--rule)" }}>
            <KouAvatar name={m.from} size={36} />
            <span className="flex-1"><span className={m.unread ? "font-semibold" : ""}>{m.from} {m.text}</span><span className="block text-xs" style={{ color: "var(--ink-3)" }}>{m.time}</span></span>
            {m.unread ? <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--accent)" }}><span className="sr-only">未读</span></span> : null}
          </button>
        ))}
        {shown.length === 0 ? <p className="py-12 text-center text-[13px]">没有未读消息</p> : null}
      </KouCard>
    </DemoPage>
  );
}
