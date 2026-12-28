import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import {
  KouButton,
  KouCalendar,
  KouChip,
  KouDataTable,
  KouDateRangePicker,
  KouLineChart,
  KouSelect,
  type KouDateRange
} from "@kou-ui/react";
import { useNotify } from "./Notify.js";

interface WorkOrder {
  id: string;
  product: string;
  line: string;
  qty: number;
  done: number;
  due: string;
  late: boolean;
}

const LINES = ["一号线", "二号线", "三号线"];
const PRODUCTS = ["电机支架", "控制柜底座", "防护罩", "直线导轨", "操作面板", "传动轴套"];

/** Made-up work orders */
const ORDERS: readonly WorkOrder[] = Array.from({ length: 34 }, (_, i) => {
  const qty = 120 + ((i * 137) % 480);
  return {
    id: `WO-${2601 + i}`,
    product: PRODUCTS[(i * 5) % PRODUCTS.length],
    line: LINES[(i * 7) % LINES.length],
    qty,
    done: Math.min(100, (i * 29 + 18) % 118),
    due: `2027-01-${String(4 + ((i * 11) % 24)).padStart(2, "0")}`,
    late: i % 9 === 3
  };
});

const HOURS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, "0")}:00`);
const ACTUAL = [0, 62, 148, 231, 296, 322, 418, 506, 588, 641, 733, 812, 894];
const PLAN = [0, 70, 140, 210, 280, 315, 385, 455, 525, 595, 665, 735, 805];

const progressText = (order: WorkOrder) => (order.done >= 100 ? "已完工" : order.late ? "延误" : "进行中");

/** One working screen built from the reworked controls. Everything in it responds. */
export function WorkSample() {
  const notify = useNotify();
  const [line, setLine] = useState("all");
  const [range, setRange] = useState<KouDateRange>({ start: "2027-01-04", end: "2027-01-22" });
  const [first, setFirst] = useState<string | null>(null);
  const [checked, setChecked] = useState<readonly string[]>(["WO-2602", "WO-2604"]);
  const [selected, setSelected] = useState<string>();
  const [busy, setBusy] = useState(false);

  const rows = useMemo(
    () =>
      ORDERS.filter(
        (order) =>
          (line === "all" || order.line === line) &&
          (range.start === "" || (order.due >= range.start && order.due <= range.end))
      ),
    [line, range]
  );
  const chosen = rows.filter((order) => checked.includes(order.id));

  const pickDay = (iso: string) => {
    if (first === null) return setFirst(iso);
    setRange(first <= iso ? { start: first, end: iso } : { start: iso, end: first });
    setFirst(null);
  };
  const exportRows = () => {
    setBusy(true);
    window.setTimeout(() => {
      setBusy(false);
      notify("这是示例，没有真的导出文件");
    }, 1200);
  };

  return (
    <div className="space-y-5">
      <div className="kou-card overflow-hidden">
        <div className="p-4 flex flex-wrap items-center gap-2.5">
          <KouSelect
            aria-label="产线"
            className="w-36"
            value={line}
            onChange={setLine}
            options={[
              { value: "all", label: "全部产线", hint: String(ORDERS.length) },
              ...LINES.map((name) => ({ value: name, label: name, hint: String(ORDERS.filter((order) => order.line === name).length) }))
            ]}
          />
          <KouDateRangePicker aria-label="交期" className="w-full sm:w-[238px]" value={range} onChange={setRange} />
          <span className="flex-1" />
          <span className="text-[13px] kou-tabular" style={{ color: "var(--ink-2)" }}>
            {chosen.length > 0 ? `已选 ${chosen.length} 张` : `共 ${rows.length} 张`}
          </span>
          <KouButton variant="ghost" disabled={chosen.length === 0} onClick={() => setChecked([])}>取消选择</KouButton>
          <KouButton icon={<Download size={14} />} loading={busy} onClick={exportRows}>导出</KouButton>
        </div>
        <div className="px-4 pb-4">
          <KouDataTable
            rows={rows}
            getRowKey={(order) => order.id}
            pageSize={6}
            checkedKeys={checked}
            onCheckedChange={setChecked}
            selectedKey={selected}
            onSelectRow={(order) => setSelected(order.id === selected ? undefined : order.id)}
            emptyText="这段时间没有工单"
            columns={[
              { key: "id", header: "工单", mono: true, sortValue: (order) => order.id, render: (order) => <span className="font-medium whitespace-nowrap">{order.id}</span> },
              { key: "product", header: "产品", render: (order) => <span className="whitespace-nowrap">{order.product}</span> },
              { key: "line", header: "产线", render: (order) => <span className="whitespace-nowrap" style={{ color: "var(--ink-2)" }}>{order.line}</span> },
              {
                key: "done",
                header: "进度",
                sortValue: (order) => order.done,
                render: (order) => (
                  <span className="flex items-center gap-3">
                    <span className="w-28 h-1 rounded-full overflow-hidden" style={{ backgroundColor: "var(--vp-hover)" }}>
                      <span className="block h-full rounded-full" style={{ width: `${order.done}%`, backgroundColor: order.done >= 100 ? "var(--h3)" : "var(--accent)" }} />
                    </span>
                    <span className="w-9 kou-tabular" style={{ color: "var(--ink-2)" }}>{order.done}%</span>
                  </span>
                )
              },
              { key: "state", header: "状态", render: (order) => <KouChip alertDot={order.late && order.done < 100}>{progressText(order)}</KouChip> },
              { key: "due", header: "交期", align: "right", sortValue: (order) => order.due, render: (order) => <span className="whitespace-nowrap">{order.due}</span> },
              { key: "qty", header: "数量", align: "right", sortValue: (order) => order.qty, render: (order) => order.qty.toLocaleString("zh-CN") }
            ]}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-5">
        <div className="kou-card min-w-0 p-5">
          <div className="pb-4 flex items-baseline gap-3">
            <h3 className="text-sm font-semibold">今日产量</h3>
            <span className="ml-auto text-2xl font-semibold tracking-tight kou-tabular">894</span>
            <span className="text-[13px]" style={{ color: "var(--ink-2)" }}>件，比计划多 89</span>
          </div>
          <KouLineChart
            title="今天每小时累计产量，实际和计划"
            area
            height={272}
            labels={HOURS}
            series={[{ name: "实际", values: ACTUAL }, { name: "计划", values: PLAN, dashed: true }]}
          />
        </div>
        <div className="kou-card p-5 flex flex-col items-center">
          <KouCalendar value={first ?? range.start} end={first ? "" : range.end} onChange={pickDay} />
          <p className="w-full mt-auto pt-3 text-xs" style={{ color: "var(--ink-2)" }}>
            {first ? "再选结束日期" : "选两天，上面的表格会跟着筛选"}
          </p>
        </div>
      </div>
    </div>
  );
}
