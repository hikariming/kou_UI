import { useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  KouAlert,
  KouButton,
  KouCard,
  KouCheckbox,
  KouDescriptions,
  KouDatePicker,
  KouField,
  KouInput,
  KouRadioGroup,
  KouRate,
  KouResult,
  KouSelect,
  KouSlider,
  KouSteps,
  KouSwitch,
  KouTextarea,
  KouUpload
} from "@kou-ui/react";
import { DemoPage, openDemo, PEOPLE, TODAY, useNotify } from "../shared.js";

const PEOPLE_OPTIONS = PEOPLE.map((name) => ({ value: name, label: name }));

export function BasicFormPage() {
  const notify = useNotify();
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [goal, setGoal] = useState("");
  const [owner, setOwner] = useState("");
  const [weight, setWeight] = useState(40);
  const [visible, setVisible] = useState<"public" | "team" | "private">("public");
  const [remind, setRemind] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const errors = {
    title: title.trim() ? undefined : "请填写标题",
    dates: !start || !end ? "请选择开始和结束日期" : end < start ? "结束日期不能早于开始日期" : undefined,
    goal: goal.trim() ? undefined : "请填写目标"
  };
  const shown = submitted ? errors : { title: undefined, dates: undefined, goal: undefined };

  return (
    <DemoPage title="基础表单" description="收集或核对信息，适合字段不多的场景。">
      <KouCard>
        <form
          className="py-4 max-w-xl mx-auto space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
            if (Object.values(errors).some(Boolean)) notify("还有内容没填好，请检查标红的地方");
            else openDemo("result-success");
          }}
        >
          <KouField label="标题" required error={shown.title}>
            <KouInput value={title} aria-invalid={Boolean(shown.title)} onChange={(e) => setTitle(e.target.value)} placeholder="给目标起个名字" />
          </KouField>
          <div className="grid grid-cols-2 gap-4">
            <KouField label="开始日期" required error={shown.dates}>
              <KouDatePicker value={start} aria-invalid={Boolean(shown.dates)} onChange={setStart} />
            </KouField>
            <KouField label="结束日期" required>
              <KouDatePicker value={end} aria-invalid={Boolean(shown.dates)} onChange={setEnd} />
            </KouField>
          </div>
          <KouField label="目标" required error={shown.goal}>
            <KouTextarea rows={4} value={goal} aria-invalid={Boolean(shown.goal)} onChange={(e) => setGoal(e.target.value)} placeholder="要达到什么结果" />
          </KouField>
          <KouField label="负责人" hint="选填">
            <KouSelect value={owner} onChange={setOwner} placeholder="选择成员" options={PEOPLE_OPTIONS} />
          </KouField>
          <div className="space-y-2 text-[13px]">
            <div className="font-medium">权重</div>
            <KouSlider label="权重" value={weight} onChange={setWeight} />
          </div>
          <div className="space-y-2.5 text-[13px]">
            <div className="font-medium">谁能看到</div>
            <KouRadioGroup
              label="谁能看到"
              value={visible}
              onChange={setVisible}
              options={[
                { value: "public", label: "所有人" },
                { value: "team", label: "团队成员" },
                { value: "private", label: "仅自己" }
              ]}
            />
          </div>
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-medium">到期前提醒</span>
            <KouSwitch label="到期前提醒" checked={remind} onChange={setRemind} />
          </div>
          <div className="flex gap-2">
            <KouButton type="submit" variant="primary">提交</KouButton>
            <KouButton onClick={() => notify("草稿已保存")}>存草稿</KouButton>
          </div>
        </form>
      </KouCard>
    </DemoPage>
  );
}

export function StepFormPage() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("春季活动");
  const [plan, setPlan] = useState("standard");
  const [seats, setSeats] = useState("20");
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);
  const seatCount = Number(seats);
  const nameError = name.trim() ? undefined : "请填写名称";
  const seatError = Number.isInteger(seatCount) && seatCount > 0 ? undefined : "请输入正整数";
  const planLabel = plan === "standard" ? "标准空间" : "大型空间";

  return (
    <DemoPage title="分步表单" description="把较长的任务拆成几步，一次只做一件事。">
      <KouCard>
        <div className="max-w-3xl mx-auto pb-8 pt-2">
          <KouSteps direction="horizontal" current={step} items={[{ title: "填写信息" }, { title: "确认信息" }, { title: "完成" }]} />
        </div>
        <div className="max-w-md mx-auto pb-4">
          {step === 0 ? (
            <form
              className="space-y-5"
              onSubmit={(e) => {
                e.preventDefault();
                setTried(true);
                if (nameError || seatError) return;
                setTried(false);
                setStep(1);
              }}
            >
              <KouField label="空间名称" required error={tried ? nameError : undefined}>
                <KouInput value={name} aria-invalid={tried && Boolean(nameError)} onChange={(e) => setName(e.target.value)} />
              </KouField>
              <KouField label="类型" required>
                <KouSelect value={plan} onChange={setPlan} options={[{ value: "standard", label: "标准空间" }, { value: "large", label: "大型空间" }]} />
              </KouField>
              <KouField label="成员数量" required error={tried ? seatError : undefined}>
                <KouInput inputMode="numeric" value={seats} aria-invalid={tried && Boolean(seatError)} onChange={(e) => setSeats(e.target.value)} />
              </KouField>
              <KouButton type="submit" variant="primary">下一步</KouButton>
            </form>
          ) : step === 1 ? (
            <div className="space-y-6">
              <KouAlert title="创建后可以改名称，不能改类型。" />
              <KouDescriptions
                columns={1}
                items={[
                  { label: "空间名称", value: name },
                  { label: "类型", value: planLabel },
                  { label: "成员数量", value: `${seatCount} 人` }
                ]}
              />
              <KouCheckbox checked={agreed} onChange={setAgreed} label="信息无误" />
              <div className="flex gap-2">
                <KouButton variant="primary" disabled={!agreed} onClick={() => setStep(3)}>创建</KouButton>
                <KouButton onClick={() => setStep(0)}>上一步</KouButton>
              </div>
            </div>
          ) : (
            <KouResult
              status="success"
              title="创建成功"
              text={`“${name}”已经可以使用。`}
              actions={
                <KouButton
                  variant="primary"
                  onClick={() => {
                    setStep(0);
                    setAgreed(false);
                  }}
                >
                  再建一个
                </KouButton>
              }
            />
          )}
        </div>
      </KouCard>
    </DemoPage>
  );
}

interface MemberRow {
  key: number;
  name: string;
  role: string;
  hours: string;
}

export function AdvancedFormPage() {
  const notify = useNotify();
  const nextKey = useRef(3);
  const [name, setName] = useState("组件库二期");
  const [owner, setOwner] = useState<string>(PEOPLE[1]);
  const [due, setDue] = useState("2027-03-31");
  const [priority, setPriority] = useState(3);
  const [note, setNote] = useState("");
  const [files, setFiles] = useState<readonly string[]>([]);
  const [rows, setRows] = useState<readonly MemberRow[]>([
    { key: 1, name: "林岚", role: "设计", hours: "40" },
    { key: 2, name: "周越", role: "开发", hours: "80" }
  ]);
  const [submitted, setSubmitted] = useState(false);
  const nameError = name.trim() ? undefined : "请填写项目名称";
  const dueError = due > TODAY ? undefined : "日期要晚于今天";
  const badHours = (row: MemberRow) => !(Number(row.hours) > 0);
  const total = rows.reduce((sum, row) => sum + (badHours(row) ? 0 : Number(row.hours)), 0);
  const patch = (key: number, next: Partial<MemberRow>) =>
    setRows((prev) => prev.map((row) => (row.key === key ? { ...row, ...next } : row)));

  const submit = () => {
    setSubmitted(true);
    if (nameError || dueError || rows.some(badHours)) notify("还有内容没填好，请检查标红的地方");
    else openDemo("result-success");
  };

  return (
    <DemoPage
      title="高级表单"
      description="一次提交多组信息，内容用细线分组。"
      actions={
        <>
          <KouButton onClick={() => notify("草稿已保存")}>存草稿</KouButton>
          <KouButton variant="primary" onClick={submit}>提交</KouButton>
        </>
      }
    >
      <KouCard title="项目信息">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          <KouField label="项目名称" required error={submitted ? nameError : undefined}>
            <KouInput value={name} aria-invalid={submitted && Boolean(nameError)} onChange={(e) => setName(e.target.value)} />
          </KouField>
          <KouField label="负责人" required>
            <KouSelect value={owner} onChange={setOwner} options={PEOPLE_OPTIONS} />
          </KouField>
          <KouField label="截止日期" required error={submitted ? dueError : undefined}>
            <KouDatePicker value={due} aria-invalid={submitted && Boolean(dueError)} onChange={setDue} />
          </KouField>
          <div className="space-y-1.5 text-[13px]">
            <div className="font-medium">优先级</div>
            <KouRate label="优先级" value={priority} onChange={setPriority} />
          </div>
          <div className="sm:col-span-2">
            <KouField label="说明">
              <KouTextarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
            </KouField>
          </div>
        </div>
      </KouCard>
      <KouCard
        title="成员安排"
        extra={
          <KouButton
            size="sm"
            icon={<Plus size={13} />}
            onClick={() => setRows((prev) => [...prev, { key: nextKey.current++, name: PEOPLE[prev.length % PEOPLE.length], role: "开发", hours: "20" }])}
          >
            添加成员
          </KouButton>
        }
        footer={<span className="kou-tabular">共 {rows.length} 人，{total} 小时</span>}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-[13px]">
            <thead>
              <tr style={{ color: "var(--ink-2)", borderBottom: "1px solid var(--rule-strong)" }}>
                {["成员", "分工", "工时"].map((head) => (
                  <th key={head} className="pb-2.5 pr-4 text-left font-semibold">{head}</th>
                ))}
                <th className="w-12" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr key={row.key} style={{ borderBottom: "1px solid var(--rule)" }}>
                  <td className="py-2.5 pr-4"><KouSelect aria-label={`第 ${idx + 1} 行成员`} value={row.name} onChange={(value) => patch(row.key, { name: value })} options={PEOPLE_OPTIONS} /></td>
                  <td className="py-2.5 pr-4"><KouInput aria-label={`第 ${idx + 1} 行分工`} value={row.role} onChange={(e) => patch(row.key, { role: e.target.value })} /></td>
                  <td className="py-2.5 pr-4"><KouInput aria-label={`第 ${idx + 1} 行工时`} inputMode="numeric" value={row.hours} aria-invalid={submitted && badHours(row)} onChange={(e) => patch(row.key, { hours: e.target.value })} /></td>
                  <td className="py-2.5 text-right">
                    <KouButton size="sm" variant="ghost" aria-label={`删除第 ${idx + 1} 行`} disabled={rows.length === 1} icon={<Trash2 size={14} />} onClick={() => setRows((prev) => prev.filter((item) => item.key !== row.key))} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </KouCard>
      <KouCard title="附件">
        <KouUpload
          multiple
          hint="示例页面，不会真的上传"
          onFiles={(list) => setFiles((prev) => [...prev, ...list.map((file) => file.name)])}
        />
        {files.length > 0 ? (
          <ul className="pt-3 list-none text-[13px]">
            {files.map((file, idx) => (
              <li key={idx} className="py-1.5 flex items-center justify-between gap-4">
                <span className="truncate">{file}</span>
                <KouButton size="sm" variant="ghost" onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}>移除</KouButton>
              </li>
            ))}
          </ul>
        ) : null}
      </KouCard>
    </DemoPage>
  );
}
