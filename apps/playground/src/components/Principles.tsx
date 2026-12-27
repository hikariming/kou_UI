import type { ReactNode } from "react";
import { KouButton, KouChip } from "@kou-ui/react";

const LINES = [
  { name: "一号线", output: "12,480", alert: false },
  { name: "二号线", output: "9,615", alert: false },
  { name: "三号线", output: "871", alert: true }
] as const;

const DEVICE = [
  { label: "设备", value: "冲压机 A-07" },
  { label: "负责人", value: "陈宇" },
  { label: "下次检修", value: "3 月 12 日" }
] as const;

function RuledRow({ last, children }: { last: boolean; children: ReactNode }) {
  return (
    <div
      className="py-2.5 flex items-center justify-between gap-4"
      style={{ borderBottom: last ? "none" : "1px solid var(--rule)" }}
    >
      {children}
    </div>
  );
}

const PRINCIPLES: readonly {
  title: string;
  text: string;
  specimen: ReactNode;
}[] = [
  {
    title: "一页一印",
    text: "像一幅字只盖一方印，每页只有一个实心主按钮。",
    specimen: (
      <div className="flex items-center gap-2">
        <KouButton variant="secondary">存为草稿</KouButton>
        <KouButton variant="primary">提交审批</KouButton>
      </div>
    )
  },
  {
    title: "留白分区",
    text: "用留白和细线分区，不靠大块颜色。",
    specimen: (
      <div className="w-full">
        {DEVICE.map((row, idx) => (
          <RuledRow key={row.label} last={idx === DEVICE.length - 1}>
            <span style={{ color: "var(--ink-2)" }}>{row.label}</span>
            <span>{row.value}</span>
          </RuledRow>
        ))}
      </div>
    )
  },
  {
    title: "数字可靠",
    text: "数字逐位对齐，只有异常才加标记。",
    specimen: (
      <div className="w-full">
        {LINES.map((row, idx) => (
          <RuledRow key={row.name} last={idx === LINES.length - 1}>
            <span style={{ color: "var(--ink-2)" }}>{row.name}</span>
            <span className="flex items-center gap-3">
              {row.alert ? <KouChip alertDot>产量偏低</KouChip> : null}
              <span className="kou-tabular">{row.output}</span>
            </span>
          </RuledRow>
        ))}
      </div>
    )
  }
];

/** The three design principles, each shown with real components. */
export function Principles() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-14">
      {PRINCIPLES.map((item) => (
        <div key={item.title}>
          <div inert className="h-36 flex items-center text-sm">
            {item.specimen}
          </div>
          <h3 className="mt-6 text-lg font-semibold">{item.title}</h3>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
            {item.text}
          </p>
        </div>
      ))}
    </div>
  );
}
