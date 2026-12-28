import { useMemo, useState } from "react";
import {
  KouBarChart,
  KouButton,
  KouCard,
  KouDataTable,
  KouDonutChart,
  KouLineChart,
  KouProgress,
  KouSegmented,
  KouSparkline,
  KouTabs
} from "@kou-ui/react";
import { downloadCsv, formatNumber, Line, Muted } from "../shared.js";

const VISITS = [42, 38, 35, 28, 36, 49, 44, 46, 43, 58, 48, 36, 26, 41, 38, 47];
const EVENTS = [32, 24, 18, 8, 18, 31, 22, 27, 24, 40, 28, 12, 5, 24, 12, 28];

type Range = "week" | "month" | "year";
type Metric = "visits" | "signups";

const RANGES: Readonly<Record<Range, { labels: readonly string[]; now: readonly number[]; before: readonly number[] }>> = {
  week: {
    labels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    now: [820, 932, 901, 1034, 1290, 730, 620],
    before: [760, 810, 870, 940, 1105, 790, 640]
  },
  month: {
    labels: ["第 1 周", "第 2 周", "第 3 周", "第 4 周"],
    now: [5210, 6140, 5870, 6930],
    before: [4980, 5420, 6010, 6120]
  },
  year: {
    labels: Array.from({ length: 12 }, (_, i) => `${i + 1}月`),
    now: [6200, 7100, 6800, 7600, 8100, 7900, 8800, 9300, 9100, 9900, 10400, 11200],
    before: [5100, 5600, 5900, 6100, 6900, 7200, 7000, 7700, 8200, 8100, 8900, 9400]
  }
};

const PAGES = ["首页", "产品介绍", "帮助中心", "价格", "博客", "更新日志", "联系我们"];

const KEYWORDS = Array.from({ length: 24 }, (_, i) => ({
  rank: i + 1,
  word: ["组件库", "后台模板", "暗色模式", "数据表格", "表单校验", "图表", "主题定制", "权限管理"][i % 8] + (i < 8 ? "" : ` ${Math.floor(i / 8) + 1}`),
  users: 2380 - i * 83,
  change: ((i * 17) % 41) - 14
}));

const SOURCES = [
  { label: "直接访问", value: 4544 },
  { label: "搜索引擎", value: 3321 },
  { label: "社交媒体", value: 2113 },
  { label: "外部链接", value: 1341 },
  { label: "其他", value: 731 }
];

const HOURS = Array.from({ length: 24 }, (_, i) => `${i}:00`);
const DESKTOP = [12, 8, 6, 5, 5, 9, 18, 42, 76, 95, 102, 98, 74, 82, 99, 104, 97, 80, 62, 55, 51, 44, 32, 20];
const MOBILE = [30, 21, 14, 9, 8, 14, 32, 58, 61, 52, 49, 55, 78, 66, 51, 48, 53, 67, 82, 96, 104, 99, 78, 49];

function Change({ label, value }: { label: string; value: number }) {
  return (
    <span className="whitespace-nowrap">
      <Muted>{label}</Muted>{" "}
      <span className="kou-tabular">
        {Math.abs(value)}% {value >= 0 ? "↑" : "↓"}
      </span>
    </span>
  );
}

export function AnalysisPage() {
  const [range, setRange] = useState<Range>("year");
  const [metric, setMetric] = useState<Metric>("visits");
  const data = RANGES[range];
  const scale = metric === "visits" ? 1 : 0.12;
  const series = useMemo(
    () => [
      { name: "本期", values: data.now.map((value) => Math.round(value * scale)) },
      { name: "上期", values: data.before.map((value) => Math.round(value * scale)) }
    ],
    [data, scale]
  );

  return (
    <div className="kou-stack space-y-8">
      <h1 className="sr-only">分析页</h1>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-x-5 sm:gap-x-10 gap-y-8">
        <KouCard footer={<><Muted>日均</Muted> 280</>}>
          <div className="text-[13px]"><Muted>总访问量</Muted></div>
          <div className="pt-1 pb-4 text-2xl sm:text-3xl font-semibold kou-tabular">102,400</div>
          <div className="h-12 flex flex-wrap items-end content-end gap-x-4 text-[13px]">
            <Change label="周同比" value={12} />
            <Change label="日同比" value={-3} />
          </div>
        </KouCard>
        <KouCard footer={<><Muted>今日</Muted> 1,234</>}>
          <div className="text-[13px]"><Muted>活跃用户</Muted></div>
          <div className="pt-1 pb-4 text-2xl sm:text-3xl font-semibold kou-tabular">8,846</div>
          <KouSparkline title="近 16 天活跃用户" values={VISITS} />
        </KouCard>
        <KouCard footer={<><Muted>完成率</Muted> 60%</>}>
          <div className="text-[13px]"><Muted>完成任务</Muted></div>
          <div className="pt-1 pb-4 text-2xl sm:text-3xl font-semibold kou-tabular">6,560</div>
          <KouSparkline title="近 16 天完成任务" values={EVENTS} type="bar" />
        </KouCard>
        <KouCard footer={<div className="flex flex-wrap gap-x-5"><Change label="周同比" value={8} /><Change label="日同比" value={1} /></div>}>
          <div className="text-[13px]"><Muted>季度目标</Muted></div>
          <div className="pt-1 pb-4 text-2xl sm:text-3xl font-semibold kou-tabular">78%</div>
          <div className="h-12 flex items-end">
            <KouProgress value={78} label="季度目标" showValue={false} />
          </div>
        </KouCard>
      </div>

      <KouCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <KouTabs
            value={metric}
            onChange={setMetric}
            items={[
              { value: "visits", label: "访问量" },
              { value: "signups", label: "注册量" }
            ]}
          />
          <KouSegmented
            value={range}
            onChange={setRange}
            options={[
              { value: "week", label: "本周" },
              { value: "month", label: "本月" },
              { value: "year", label: "本年" }
            ]}
          />
        </div>
        <div className="pt-5 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_280px] gap-10">
          <KouBarChart title="本期与上期对比" labels={data.labels} series={series} height={320} />
          <div>
            <h2 className="pb-4 text-sm font-semibold">页面排行</h2>
            <ol className="list-none space-y-4 text-[13px]">
              {PAGES.map((name, idx) => (
                <li key={name} className="flex items-center gap-3">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold"
                    style={
                      idx < 3
                        ? { backgroundColor: "var(--accent)", color: "var(--accent-fg)" }
                        : { backgroundColor: "var(--vp-well)", color: "var(--ink-2)" }
                    }
                  >
                    {idx + 1}
                  </span>
                  <span className="flex-1">{name}</span>
                  <span className="kou-tabular">
                    {formatNumber(Math.round(series[0].values.reduce((a, b) => a + b, 0) * (0.24 - idx * 0.031)))}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </KouCard>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-10 gap-y-8">
        <KouCard
          title="热门搜索"
          extra={
            <KouButton
              size="sm"
              variant="ghost"
              onClick={() => downloadCsv("热门搜索", ["排名", "关键词", "用户数", "周涨幅%"], KEYWORDS.map((r) => [r.rank, r.word, r.users, r.change]))}
            >
              导出
            </KouButton>
          }
        >
          <KouDataTable
            rows={KEYWORDS}
            getRowKey={(r) => String(r.rank)}
            pageSize={6}
            columns={[
              { key: "rank", header: "排名", render: (r) => r.rank },
              { key: "word", header: "关键词", render: (r) => <Line>{r.word}</Line> },
              { key: "users", header: "用户数", align: "right", sortValue: (r) => r.users, render: (r) => formatNumber(r.users) },
              {
                key: "change",
                header: "周涨幅",
                align: "right",
                sortValue: (r) => r.change,
                render: (r) => <Line>{`${Math.abs(r.change)}% ${r.change >= 0 ? "↑" : "↓"}`}</Line>
              }
            ]}
          />
        </KouCard>
        <KouCard title="访问来源">
          <div className="h-full flex items-center">
            <div className="flex-1">
              <KouDonutChart title="访问来源占比" data={SOURCES} centerLabel="总访问" />
            </div>
          </div>
        </KouCard>
      </div>

      <KouCard title="全天访问趋势">
        <KouLineChart
          title="桌面端和移动端每小时访问量"
          labels={HOURS}
          palette="series"
          series={[
            { name: "桌面端", values: DESKTOP },
            { name: "移动端", values: MOBILE }
          ]}
          area
        />
      </KouCard>
    </div>
  );
}
