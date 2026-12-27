import { useState } from "react";
import {
  KouAlert,
  KouAvatar,
  KouButton,
  KouCard,
  KouChip,
  KouDataTable,
  KouDescriptions,
  KouLineChart,
  KouProgress,
  KouSteps,
  KouTabs,
  KouTimeline
} from "@kou-ui/react";
import { DemoPage, Line, openDemo, PEOPLE, useNotify } from "../shared.js";

const FILES = [
  { name: "需求说明.pdf", size: 2.4, by: "林岚", date: "2026-12-18" },
  { name: "界面稿.fig", size: 18.6, by: "沈知夏", date: "2026-12-20" },
  { name: "测试记录.xlsx", size: 0.8, by: "周越", date: "2026-12-24" }
];

export function BasicDetailPage() {
  return (
    <DemoPage title="基础详情页" description="信息不多时，从上到下排开就好。">
      <KouCard title="申请信息">
        <KouDescriptions
          items={[
            { label: "编号", value: "23421" },
            { label: "状态", value: <KouChip>已通过</KouChip> },
            { label: "提交时间", value: "2026-12-18 10:24" },
            { label: "申请人", value: "林岚" },
            { label: "部门", value: "体验设计组" },
            { label: "完成时间", value: "2026-12-20 16:02" }
          ]}
        />
      </KouCard>
      <KouCard title="联系信息">
        <KouDescriptions items={[{ label: "姓名", value: "林岚" }, { label: "电话", value: "000-0000-0000" }, { label: "备注", value: "工作日白天联系" }]} />
      </KouCard>
      <KouCard title="附件">
        <KouDataTable
          rows={FILES}
          getRowKey={(r) => r.name}
          columns={[
            { key: "name", header: "文件", render: (r) => <Line strong>{r.name}</Line> },
            { key: "size", header: "大小", align: "right", sortValue: (r) => r.size, render: (r) => <Line>{r.size} MB</Line> },
            { key: "by", header: "上传人", render: (r) => <Line>{r.by}</Line> },
            { key: "date", header: "日期", align: "right", sortValue: (r) => r.date, render: (r) => <Line>{r.date}</Line> }
          ]}
        />
      </KouCard>
      <KouCard title="处理过程">
        <KouTimeline items={[{ title: "申请通过", text: "江临：内容完整", time: "2026-12-20 16:02" }, { title: "补充附件", text: "林岚", time: "2026-12-20 09:15" }, { title: "提交申请", text: "林岚", time: "2026-12-18 10:24" }]} />
      </KouCard>
    </DemoPage>
  );
}

export function AdvancedDetailPage() {
  const notify = useNotify();
  const [tab, setTab] = useState<"detail" | "members" | "logs">("detail");
  const [step, setStep] = useState(2);
  const [warning, setWarning] = useState(true);
  const done = step >= 4;
  return (
    <DemoPage
      title="官网改版"
      description="重做首页和文档页，三月底前上线。"
      actions={
        <>
          <KouButton onClick={() => openDemo("form-advanced")}>编辑</KouButton>
          <KouButton variant="primary" disabled={done} onClick={() => { setStep(step + 1); notify("已进入下一阶段"); }}>{done ? "已完成" : "进入下一阶段"}</KouButton>
        </>
      }
    >
      {warning ? <KouAlert tone="error" title="测试时间偏紧" onClose={() => setWarning(false)}>离截止日期还有 12 天，还有 5 项没有验收。</KouAlert> : null}
      <KouCard>
        <div className="space-y-8">
          <KouDescriptions
            items={[
              { label: "负责人", value: <span className="flex items-center gap-2"><KouAvatar name="林岚" size={20} />林岚</span> },
              { label: "开始日期", value: "2026-11-02" },
              { label: "截止日期", value: "2027-03-31" },
              { label: "参与人数", value: "6 人" },
              { label: "优先级", value: "高" },
              { label: "进度", value: <span className="block w-40"><KouProgress label="项目进度" value={step * 25} /></span> }
            ]}
          />
          <KouSteps direction="horizontal" current={step} items={[{ title: "立项" }, { title: "设计" }, { title: "开发" }, { title: "验收" }]} />
        </div>
      </KouCard>
      <KouCard>
        <div><KouTabs value={tab} onChange={setTab} items={[{ value: "detail", label: "工作量" }, { value: "members", label: "成员", count: 6 }, { value: "logs", label: "操作记录" }]} /></div>
        <div className="pt-5">
          {tab === "detail" ? (
            <KouLineChart title="计划和实际剩余任务数" labels={Array.from({ length: 10 }, (_, i) => `第 ${i + 1} 周`)} series={[{ name: "实际剩余", values: [96, 92, 85, 80, 71, 66, 60, 49, 41, 34] }, { name: "计划剩余", values: [96, 87, 78, 69, 60, 51, 42, 33, 24, 15] }]} />
          ) : tab === "members" ? (
            <KouDataTable
              rows={PEOPLE.slice(1)}
              getRowKey={(name) => name}
              columns={[
                { key: "name", header: "成员", render: (name) => <span className="flex items-center gap-2 whitespace-nowrap"><KouAvatar name={name} size={24} />{name}</span> },
                { key: "role", header: "分工", render: (name) => ["设计", "开发", "测试"][name.charCodeAt(0) % 3] },
                { key: "tasks", header: "任务数", align: "right", render: (name) => (name.charCodeAt(0) % 9) + 3 }
              ]}
            />
          ) : (
            <KouTimeline items={[{ title: "进入开发阶段", text: "林岚", time: "2026-12-15" }, { title: "设计稿定稿", text: "沈知夏", time: "2026-12-12" }, { title: "项目创建", text: "陈宇", time: "2026-11-02" }]} />
          )}
        </div>
      </KouCard>
    </DemoPage>
  );
}
