import { useState } from "react";
import { ArrowRight, BookOpen, Palette, SquarePen, Table2 } from "lucide-react";
import {
  KouAvatar,
  KouButton,
  KouCard,
  KouCheckbox,
  KouInput,
  KouProgress,
  KouRadarChart,
  KouTimeline
} from "@kou-ui/react";
import { DEMO_NAV } from "../nav.js";
import { openDemo, PEOPLE, USER_NAME } from "../shared.js";

const PROJECTS = [
  { name: "官网改版", text: "重做首页和文档页", owner: "林岚", progress: 72 },
  { name: "移动端应用", text: "支持离线使用", owner: "周越", progress: 45 },
  { name: "组件库", text: "补齐表单和图表", owner: "许知远", progress: 88 },
  { name: "帮助中心", text: "整理常见问题", owner: "沈知夏", progress: 30 },
  { name: "数据看板", text: "统一指标口径", owner: "江临", progress: 61 },
  { name: "账号体系", text: "支持单点登录", owner: "顾言", progress: 16 }
] as const;

export function WorkplacePage() {
  const [todos, setTodos] = useState([
    { id: 1, text: "审阅官网改版方案", done: false },
    { id: 2, text: "回复 3 条评论", done: false },
    { id: 3, text: "更新周报", done: true }
  ]);
  const [draft, setDraft] = useState("");
  const add = () => {
    if (!draft.trim()) return;
    setTodos((prev) => [...prev, { id: Date.now(), text: draft.trim(), done: false }]);
    setDraft("");
  };

  return (
    <div className="kou-stack space-y-8">
      <KouCard>
        <div className="flex flex-wrap items-center gap-5">
          <KouAvatar name={USER_NAME} size={64} />
          <div className="flex-1 min-w-[200px]">
            <h1 className="text-xl font-semibold">下午好，{USER_NAME}</h1>
            <p className="pt-1 text-[13px]" style={{ color: "var(--ink-2)" }}>
              产品设计师 · 体验设计组
            </p>
          </div>
          <dl className="flex gap-8 text-right">
            {[["项目", "6"], ["待办", String(todos.filter((t) => !t.done).length)], ["本周提交", "48"]].map(([label, value]) => (
              <div key={label}>
                <dt className="text-[13px]" style={{ color: "var(--ink-2)" }}>{label}</dt>
                <dd className="text-2xl font-semibold kou-tabular">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </KouCard>
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-x-10 gap-y-8">
        <div className="space-y-8 min-w-0">
          <KouCard
            title="进行中的项目"
            padded={false}
            extra={<KouButton size="sm" variant="ghost" onClick={() => openDemo("list-card")}>全部项目</KouButton>}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-3">
              {PROJECTS.map((project) => (
                <button
                  key={project.name}
                  type="button"
                  onClick={() => openDemo("detail-advanced")}
                  className="p-5 text-left text-[13px] cursor-pointer hover:bg-[var(--vp-hover)]"
                  style={{ boxShadow: "0 0 0 0.5px var(--rule)" }}
                >
                  <span className="block text-sm font-semibold">{project.name}</span>
                  <span className="block pt-1 pb-4" style={{ color: "var(--ink-2)" }}>{project.text}</span>
                  <KouProgress label={`${project.name}进度`} value={project.progress} />
                  <span className="pt-3 flex items-center gap-2">
                    <KouAvatar name={project.owner} size={22} />
                    {project.owner}
                  </span>
                </button>
              ))}
            </div>
          </KouCard>
          <KouCard title="团队动态">
            <KouTimeline
              items={[
                { title: "林岚 上传了“首页第三稿”", text: "官网改版", time: "10 分钟前" },
                { title: "许知远 合并了“图表组件”", text: "组件库", time: "1 小时前" },
                { title: "周越 新建了任务“离线缓存”", text: "移动端应用", time: "3 小时前" },
                { title: "沈知夏 发布了 4 篇帮助文章", text: "帮助中心", time: "昨天" }
              ]}
            />
          </KouCard>
        </div>
        <div className="space-y-8 min-w-0">
          <KouCard title="待办">
            <div className="space-y-3">
              {todos.map((todo) => (
                <div key={todo.id}>
                  <KouCheckbox
                    checked={todo.done}
                    onChange={(done) => setTodos((prev) => prev.map((t) => (t.id === todo.id ? { ...t, done } : t)))}
                    label={<span style={todo.done ? { color: "var(--ink-3)", textDecoration: "line-through" } : undefined}>{todo.text}</span>}
                  />
                </div>
              ))}
              <form
                className="pt-1 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  add();
                }}
              >
                <KouInput className="flex-1" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="添加待办" aria-label="添加待办" />
                <KouButton type="submit">添加</KouButton>
              </form>
            </div>
          </KouCard>
          <KouCard title="能力分布">
            <KouRadarChart
              title="个人和团队的能力分布"
              labels={["效率", "质量", "协作", "创意", "热度"]}
              series={[
                { name: "我", values: [82, 90, 74, 68, 60] },
                { name: "团队", values: [70, 72, 85, 76, 80] }
              ]}
            />
          </KouCard>
          <KouCard title="成员">
            <div className="grid grid-cols-2 gap-3 text-[13px]">
              {PEOPLE.slice(1).map((name) => (
                <span key={name} className="flex items-center gap-2">
                  <KouAvatar name={name} size={24} />
                  {name}
                </span>
              ))}
            </div>
          </KouCard>
        </div>
      </div>
    </div>
  );
}

const STARTS = [
  { page: "analysis", icon: <Palette size={20} />, title: "看仪表盘", text: "六种总览页面，从日常分析到大屏。" },
  { page: "form-step", icon: <SquarePen size={20} />, title: "看表单", text: "基础、分步和高级三种写法。" },
  { page: "list-table", icon: <Table2 size={20} />, title: "看列表", text: "表格、卡片、搜索和看板。" },
  { page: "detail-advanced", icon: <BookOpen size={20} />, title: "看详情", text: "步骤、图表和成员放在一页。" }
] as const;

export function WelcomePage() {
  const count = DEMO_NAV.reduce((sum, item) => sum + (item.children?.length ?? 1), 0);
  return (
    <div className="kou-stack space-y-8">
      <KouCard>
        <div className="py-10 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">欢迎使用 kou_UI</h1>
          <p className="pt-3 max-w-xl text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
            这里有 {count} 个常见的后台页面，都由 kou_UI 组件搭成。点右上角的齿轮，可以切换亮色和暗色、导航位置和圆角。
          </p>
          <div className="pt-7">
            <KouButton variant="primary" onClick={() => openDemo("analysis")}>从仪表盘开始</KouButton>
          </div>
        </div>
      </KouCard>
      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-x-10 gap-y-8">
        {STARTS.map((item) => (
          <button key={item.page} type="button" onClick={() => openDemo(item.page)} className="kou-card p-5 text-left cursor-pointer hover:bg-[var(--vp-hover)]">
            <span style={{ color: "var(--accent-ink)" }}>{item.icon}</span>
            <span className="pt-4 flex items-center justify-between text-sm font-semibold">
              {item.title}
              <ArrowRight size={14} />
            </span>
            <span className="block pt-1 text-[13px]" style={{ color: "var(--ink-2)" }}>{item.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
