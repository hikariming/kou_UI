import { useState } from "react";
import { Ellipsis, Plus } from "lucide-react";
import {
  KouAvatar,
  KouButton,
  KouCard,
  KouChip,
  KouDataTable,
  KouDescriptions,
  KouDrawer,
  KouDropdown,
  KouField,
  KouInput,
  KouModal,
  KouPagination,
  KouProgress,
  KouSegmented,
  KouSelect,
  KouTabs,
  KouTextarea
} from "@kou-ui/react";
import {
  DemoPage,
  downloadCsv,
  formatNumber,
  Line,
  matches,
  Muted,
  openDemo,
  PEOPLE,
  SearchBox,
  Toolbar,
  useNotify
} from "../shared.js";

const TOPICS = ["设计", "开发", "产品", "运营"] as const;
const ARTICLES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  title: ["怎样写好空状态", "表格应该放多少列", "暗色模式的取色方法", "少用弹窗", "让数字更好读", "表单为什么要分步"][i % 6] + (i < 6 ? "" : "（续）"),
  text: "从实际项目里整理出来的经验，包含正反两种做法和可以直接复用的示例。",
  topic: TOPICS[i % 4],
  author: PEOPLE[i % PEOPLE.length],
  date: `2026-12-${String(25 - i).padStart(2, "0")}`,
  likes: 320 - i * 19
}));

export function SearchListPage() {
  const [tab, setTab] = useState<"articles" | "projects" | "people">("articles");
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<"全部" | (typeof TOPICS)[number]>("全部");
  const articles = ARTICLES.filter((a) => matches(query, a.title, a.author) && (topic === "全部" || a.topic === topic));
  const people = PEOPLE.filter((name) => matches(query, name));
  const projects = articles.slice(0, 6);
  const empty = <div className="py-12 text-center text-[13px]" style={{ color: "var(--ink-2)" }}>没有找到结果，换个词试试</div>;

  return (
    <DemoPage title="搜索列表">
      <KouCard>
        <div className="pt-2 flex justify-center">
          <SearchBox value={query} onChange={setQuery} placeholder="搜索标题或作者" className="w-full max-w-lg" />
        </div>
        <div className="pt-5">
          <KouTabs
            value={tab}
            onChange={setTab}
            items={[
              { value: "articles", label: "文章", count: articles.length },
              { value: "projects", label: "项目", count: projects.length },
              { value: "people", label: "成员", count: people.length }
            ]}
          />
        </div>
        {tab !== "people" ? (
          <div className="px-5 py-4 flex items-center gap-4 text-[13px]">
            <Muted>分类</Muted>
            <KouSegmented value={topic} onChange={setTopic} options={(["全部", ...TOPICS] as const).map((value) => ({ value, label: value }))} />
          </div>
        ) : null}
        <div className="pb-5">
          {tab === "articles" ? (
            articles.length === 0 ? empty : (
              <ul className="list-none">
                {articles.map((a) => (
                  <li key={a.id} className="py-5 space-y-2 text-[13px]" style={{ borderTop: "1px solid var(--rule)" }}>
                    <button type="button" className="kou-hit text-sm font-semibold cursor-pointer hover:underline underline-offset-4" onClick={() => openDemo("detail-basic")}>{a.title}</button>
                    <div><KouChip>{a.topic}</KouChip></div>
                    <p style={{ color: "var(--ink-2)" }}>{a.text}</p>
                    <div className="flex items-center gap-2">
                      <KouAvatar name={a.author} size={20} />{a.author}
                      <span className="kou-tabular" style={{ color: "var(--ink-3)" }}>{a.date} · {a.likes} 人喜欢</span>
                    </div>
                  </li>
                ))}
              </ul>
            )
          ) : tab === "projects" ? (
            projects.length === 0 ? empty : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {projects.map((a) => (
                  <button key={a.id} type="button" onClick={() => openDemo("detail-advanced")} className="kou-well overflow-hidden text-left text-[13px] cursor-pointer">
                    <Cover seed={a.id} />
                    <span className="block p-4">
                      <span className="block text-sm font-semibold">{a.title}</span>
                      <Muted>{a.author} · {a.topic}</Muted>
                    </span>
                  </button>
                ))}
              </div>
            )
          ) : people.length === 0 ? empty : (
            <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {people.map((name, idx) => (
                <div key={name} className="kou-well p-4 flex items-center gap-3 text-[13px]">
                  <KouAvatar name={name} size={40} />
                  <div><div className="font-semibold">{name}</div><Muted>{TOPICS[idx % 4]}组</Muted></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </KouCard>
    </DemoPage>
  );
}

/** Simple generated cover so the demo needs no image files. */
function Cover({ seed }: { seed: number }) {
  const shift = (seed * 47) % 120;
  return (
    <svg viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice" className="block w-full h-28" aria-hidden="true">
      <rect width="320" height="120" fill="var(--h2)" />
      <circle cx={70 + shift} cy={96 - (seed % 3) * 14} r={34 + (seed % 4) * 8} fill="var(--h4)" />
      <path d={`M0 ${100 - (seed % 3) * 8}C80 ${60 + (seed % 5) * 6} 160 120 320 ${66 + (seed % 4) * 8}V120H0Z`} fill="var(--h3)" />
    </svg>
  );
}

type TaskStatus = "未开始" | "运行中" | "已完成" | "失败";
interface TaskRow { id: string; name: string; owner: string; calls: number; status: TaskStatus; updated: string }
const STATUSES: readonly TaskStatus[] = ["未开始", "运行中", "已完成", "失败"];
const INITIAL_TASKS: readonly TaskRow[] = Array.from({ length: 46 }, (_, i) => ({
  id: `T-${1046 - i}`,
  name: ["同步通讯录", "生成周报", "清理缓存", "备份数据", "发送提醒", "检查链接"][i % 6],
  owner: PEOPLE[(i * 3) % PEOPLE.length],
  calls: ((i * 379) % 900) + 20,
  status: STATUSES[[1, 2, 2, 0, 2, 3, 1][i % 7]],
  updated: `2026-12-${String(26 - (i % 20)).padStart(2, "0")} ${String(9 + (i % 9)).padStart(2, "0")}:${String((i * 13) % 60).padStart(2, "0")}`
}));

export function TableListPage() {
  const notify = useNotify();
  const [rows, setRows] = useState(INITIAL_TASKS);
  const [draftQuery, setDraftQuery] = useState("");
  const [draftStatus, setDraftStatus] = useState("all");
  const [filter, setFilter] = useState({ query: "", status: "all" });
  const [checked, setChecked] = useState<readonly string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [name, setName] = useState("");
  const opened = rows.find((row) => row.id === openId);
  const found = rows.filter((row) => matches(filter.query, row.name, row.id, row.owner) && (filter.status === "all" || row.status === filter.status));

  return (
    <DemoPage title="查询表格" description="筛选、排序、批量操作和详情抽屉。">
      <KouCard>
        <form
          className="flex flex-wrap items-end gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            setFilter({ query: draftQuery, status: draftStatus });
          }}
        >
          <KouField label="关键词" className="w-full sm:w-56"><KouInput value={draftQuery} onChange={(e) => setDraftQuery(e.target.value)} placeholder="名称、编号或负责人" /></KouField>
          <KouField label="状态" className="w-full sm:w-40"><KouSelect value={draftStatus} onChange={setDraftStatus} options={[{ value: "all", label: "全部" }, ...STATUSES.map((s) => ({ value: s, label: s }))]} /></KouField>
          <div className="flex gap-2">
            <KouButton type="submit">查询</KouButton>
            <KouButton variant="ghost" onClick={() => { setDraftQuery(""); setDraftStatus("all"); setFilter({ query: "", status: "all" }); }}>重置</KouButton>
          </div>
        </form>
      </KouCard>
      <KouCard
        title={checked.length > 0 ? `已选 ${checked.length} 项` : "任务列表"}
        extra={
          <div className="flex gap-2">
            {checked.length > 0 ? <KouButton onClick={() => setConfirming(true)}>批量删除</KouButton> : null}
            <KouButton onClick={() => downloadCsv("任务列表", ["编号", "名称", "负责人", "调用次数", "状态", "更新时间"], found.map((r) => [r.id, r.name, r.owner, r.calls, r.status, r.updated]))}>导出</KouButton>
            <KouButton variant="primary" icon={<Plus size={14} />} onClick={() => { setName(""); setCreating(true); }}>新建</KouButton>
          </div>
        }
      >
        <KouDataTable
          rows={found}
          getRowKey={(r) => r.id}
          selectedKey={openId ?? undefined}
          onSelectRow={(r) => setOpenId(r.id)}
          checkedKeys={checked}
          onCheckedChange={setChecked}
          pageSize={10}
          emptyText="没有符合条件的任务"
          columns={[
            { key: "id", header: "编号", mono: true, sortValue: (r) => r.id, render: (r) => <Line>{r.id}</Line> },
            { key: "name", header: "名称", render: (r) => <Line strong>{r.name}</Line> },
            { key: "owner", header: "负责人", render: (r) => <Line>{r.owner}</Line> },
            { key: "calls", header: "调用次数", align: "right", sortValue: (r) => r.calls, render: (r) => formatNumber(r.calls) },
            { key: "status", header: "状态", render: (r) => <Line><KouChip alertDot={r.status === "失败"}>{r.status}</KouChip></Line> },
            { key: "updated", header: "更新时间", align: "right", sortValue: (r) => r.updated, render: (r) => <Line>{r.updated}</Line> }
          ]}
        />
      </KouCard>
      <KouDrawer
        open={Boolean(opened)}
        onClose={() => setOpenId(null)}
        title={opened?.name ?? ""}
        footer={
          opened ? (
            <KouButton
              variant="primary"
              disabled={opened.status === "运行中"}
              onClick={() => {
                setRows((prev) => prev.map((r) => (r.id === opened.id ? { ...r, status: "运行中", calls: r.calls + 1 } : r)));
                notify(`${opened.name} 已开始运行`);
                setOpenId(null);
              }}
            >
              立即运行
            </KouButton>
          ) : undefined
        }
      >
        {opened ? (
          <KouDescriptions
            columns={1}
            items={[
              { label: "编号", value: opened.id },
              { label: "负责人", value: opened.owner },
              { label: "调用次数", value: formatNumber(opened.calls) },
              { label: "状态", value: <KouChip alertDot={opened.status === "失败"}>{opened.status}</KouChip> },
              { label: "更新时间", value: opened.updated }
            ]}
          />
        ) : null}
      </KouDrawer>
      <KouModal
        open={creating}
        onClose={() => setCreating(false)}
        title="新建任务"
        footer={
          <>
            <KouButton onClick={() => setCreating(false)}>取消</KouButton>
            <KouButton
              variant="primary"
              disabled={!name.trim()}
              onClick={() => {
                const next = Math.max(1000, ...rows.map((r) => Number(r.id.slice(2)))) + 1;
                setRows((prev) => [{ id: `T-${next}`, name: name.trim(), owner: "陈宇", calls: 0, status: "未开始", updated: "2026-12-26 18:00" }, ...prev]);
                setCreating(false);
                notify(`已新建“${name.trim()}”`);
              }}
            >
              确定
            </KouButton>
          </>
        }
      >
        <KouField label="任务名称" required><KouInput autoFocus value={name} onChange={(e) => setName(e.target.value)} /></KouField>
      </KouModal>
      <KouModal
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`删除 ${checked.length} 个任务？`}
        footer={
          <>
            <KouButton onClick={() => setConfirming(false)}>取消</KouButton>
            <KouButton
              variant="primary"
              onClick={() => {
                setRows((prev) => prev.filter((r) => !checked.includes(r.id)));
                notify(`已删除 ${checked.length} 个任务`);
                setChecked([]);
                setConfirming(false);
              }}
            >
              删除
            </KouButton>
          </>
        }
      >
        删除后不能恢复。
      </KouModal>
    </DemoPage>
  );
}

const INITIAL_LIST = Array.from({ length: 14 }, (_, i) => ({
  id: i + 1,
  title: ["整理图标", "修订文案", "检查对比度", "补充截图", "更新依赖", "走查移动端", "回访用户"][i % 7],
  text: "包含说明、负责人和完成进度。",
  owner: PEOPLE[i % PEOPLE.length],
  progress: [100, 64, 82, 35, 12, 90, 48][i % 7]
}));

export function BasicListPage() {
  const notify = useNotify();
  const [items, setItems] = useState(INITIAL_LIST);
  const [status, setStatus] = useState<"all" | "doing" | "done">("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<{ id: number; title: string; text: string } | null>(null);
  const found = items.filter((item) => matches(query, item.title, item.owner) && (status === "all" || (status === "done") === (item.progress === 100)));
  const current = Math.min(page, Math.max(1, Math.ceil(found.length / 6)));

  return (
    <DemoPage title="标准列表">
      <div className="kou-card grid grid-cols-3 text-center">
        {[["进行中", items.filter((i) => i.progress < 100).length], ["已完成", items.filter((i) => i.progress === 100).length], ["平均进度", `${Math.round(items.reduce((s, i) => s + i.progress, 0) / Math.max(1, items.length))}%`]].map(([label, value], idx) => (
          <div key={label} className="my-5" style={idx ? { borderLeft: "1px solid var(--rule)" } : undefined}>
            <div className="text-[13px]" style={{ color: "var(--ink-2)" }}>{label}</div>
            <div className="text-2xl font-semibold kou-tabular">{value}</div>
          </div>
        ))}
      </div>
      <KouCard
        title="任务"
        extra={
          <Toolbar>
            <KouSegmented value={status} onChange={(next) => { setStatus(next); setPage(1); }} options={[{ value: "all", label: "全部" }, { value: "doing", label: "进行中" }, { value: "done", label: "已完成" }]} />
            <SearchBox value={query} onChange={(next) => { setQuery(next); setPage(1); }} placeholder="搜索" className="w-44" />
          </Toolbar>
        }
      >
        <ul className="list-none -mt-3">
          {found.slice((current - 1) * 6, current * 6).map((item) => (
            <li key={item.id} className="py-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px]" style={{ borderBottom: "1px solid var(--rule)" }}>
              <KouAvatar name={item.owner} size={40} />
              <div className="flex-1 min-w-[160px]"><div className="text-sm font-semibold">{item.title}</div><Muted>{item.text}</Muted></div>
              <div className="hidden md:block w-20"><Muted>负责人</Muted><div>{item.owner}</div></div>
              <div className="w-40"><KouProgress label={`${item.title}进度`} value={item.progress} /></div>
              <div className="flex">
                <KouButton size="sm" variant="ghost" onClick={() => setEditing(item)}>编辑</KouButton>
                <KouDropdown
                  label={`${item.title}的更多操作`}
                  width={128}
                  triggerClassName="kou-btn-ghost kou-touch w-8 h-7"
                  trigger={<Ellipsis size={15} />}
                  items={[
                    { id: "done", label: "标为完成", onSelect: () => setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, progress: 100 } : i))) },
                    { id: "delete", label: "删除", danger: true, onSelect: () => { setItems((prev) => prev.filter((i) => i.id !== item.id)); notify(`已删除“${item.title}”`); } }
                  ]}
                />
              </div>
            </li>
          ))}
        </ul>
        {found.length === 0 ? <p className="py-10 text-center text-[13px]">没有符合条件的任务</p> : null}
        <div className="pt-4"><KouPagination page={current} pageSize={6} total={found.length} onChange={setPage} /></div>
      </KouCard>
      <KouModal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="编辑任务"
        footer={
          <KouButton
            variant="primary"
            disabled={!editing?.title.trim()}
            onClick={() => {
              if (editing) setItems((prev) => prev.map((i) => (i.id === editing.id ? { ...i, title: editing.title.trim(), text: editing.text } : i)));
              setEditing(null);
              notify("已保存");
            }}
          >
            保存
          </KouButton>
        }
      >
        {editing ? (
          <div className="space-y-4">
            <KouField label="名称" required><KouInput value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></KouField>
            <KouField label="说明"><KouTextarea value={editing.text} onChange={(e) => setEditing({ ...editing, text: e.target.value })} /></KouField>
          </div>
        ) : null}
      </KouModal>
    </DemoPage>
  );
}

export function CardListPage() {
  const notify = useNotify();
  const [followed, setFollowed] = useState<readonly number[]>([1]);
  return (
    <DemoPage
      title="卡片列表"
      actions={<KouButton variant="primary" icon={<Plus size={14} />} onClick={() => openDemo("form-advanced")}>新建项目</KouButton>}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
        {ARTICLES.map((item) => {
          const on = followed.includes(item.id);
          return (
            <article key={item.id} className="kou-card overflow-hidden flex flex-col text-[13px]">
              <Cover seed={item.id} />
              <div className="flex-1 p-5">
                <h2 className="text-sm font-semibold">{item.title}</h2>
                <p className="pt-1.5" style={{ color: "var(--ink-2)" }}>{item.text}</p>
                <div className="pt-4 flex items-center gap-2"><KouAvatar name={item.author} size={22} />{item.author}<span className="ml-auto"><KouChip>{item.topic}</KouChip></span></div>
              </div>
              <div className="grid grid-cols-2 p-1" style={{ borderTop: "1px solid var(--rule)" }}>
                <KouButton variant="ghost" aria-pressed={on} onClick={() => { setFollowed((prev) => (on ? prev.filter((id) => id !== item.id) : [...prev, item.id])); notify(on ? "已取消关注" : "已关注"); }}>{on ? "已关注" : "关注"}</KouButton>
                <KouButton variant="ghost" onClick={() => openDemo("detail-advanced")}>查看</KouButton>
              </div>
            </article>
          );
        })}
      </div>
    </DemoPage>
  );
}
