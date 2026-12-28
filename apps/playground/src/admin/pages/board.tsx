import { useState } from "react";
import { Ellipsis } from "lucide-react";
import { KouAvatar, KouButton, KouChip, KouDropdown, KouInput } from "@kou-ui/react";
import { DemoPage, PEOPLE } from "../shared.js";

const COLUMNS = ["待开始", "进行中", "待验收", "已完成"] as const;
type Column = (typeof COLUMNS)[number];
interface Task { id: number; title: string; column: Column; owner: string; tag: string }

const TASKS: readonly Task[] = [
  "整理首页文案", "画空状态插图", "登录页校验", "表格列宽拖动", "补充键盘操作", "暗色图表配色", "升级构建工具", "导出文件名", "修正日期格式"
].map((title, i) => ({
  id: i + 1,
  title,
  column: COLUMNS[[0, 0, 0, 1, 1, 2, 3, 3, 1][i]],
  owner: PEOPLE[i % PEOPLE.length],
  tag: ["设计", "开发", "文案"][i % 3]
}));

export function BoardPage() {
  const [tasks, setTasks] = useState(TASKS);
  const [over, setOver] = useState<Column | null>(null);
  const [draft, setDraft] = useState("");
  const move = (id: number, column: Column) => {
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      return task && task.column !== column ? [...prev.filter((t) => t.id !== id), { ...task, column }] : prev;
    });
  };

  return (
    <DemoPage
      title="看板"
      description="拖动卡片换列，也可以用卡片右上角的菜单。"
      actions={
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            setTasks((prev) => [...prev, { id: Date.now(), title: draft.trim(), column: "待开始", owner: "陈宇", tag: "开发" }]);
            setDraft("");
          }}
        >
          <KouInput value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="新任务" aria-label="新任务" className="w-32 sm:w-44" />
          <KouButton type="submit" variant="primary">添加</KouButton>
        </form>
      }
    >
      <div className="overflow-x-auto pb-2">
        <div className="grid grid-cols-4 gap-4 min-w-[920px]">
          {COLUMNS.map((column) => {
            const items = tasks.filter((t) => t.column === column);
            return (
              <section
                key={column}
                aria-label={column}
                className="p-3 min-h-[420px] text-[13px]"
                style={{
                  borderRadius: "var(--panel-radius)",
                  backgroundColor: over === column ? "var(--accent-soft)" : "var(--vp-well)"
                }}
                onDragOver={(e) => { e.preventDefault(); setOver(column); }}
                onDragLeave={() => setOver(null)}
                onDrop={(e) => { e.preventDefault(); setOver(null); move(Number(e.dataTransfer.getData("text/plain")), column); }}
              >
                <h2 className="px-1 pb-3 font-semibold">{column} <span className="font-normal kou-tabular" style={{ color: "var(--sh-muted)" }}>{items.length}</span></h2>
                <div className="space-y-3">
                  {items.map((task) => (
                    <article key={task.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", String(task.id))} className="kou-card p-4 cursor-grab">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium">{task.title}</span>
                        <KouDropdown
                          label={`移动“${task.title}”`}
                          width={132}
                          triggerClassName="kou-btn-ghost kou-touch w-6 h-6"
                          trigger={<Ellipsis size={14} />}
                          items={COLUMNS.filter((c) => c !== column).map((c) => ({ id: c, label: `移到${c}`, onSelect: () => move(task.id, c) }))}
                        />
                      </div>
                      <div className="pt-4 flex items-center justify-between"><KouChip>{task.tag}</KouChip><KouAvatar name={task.owner} size={24} /></div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </DemoPage>
  );
}
