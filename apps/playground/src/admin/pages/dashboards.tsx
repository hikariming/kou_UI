import { useEffect, useState } from "react";
import { Maximize, X } from "lucide-react";
import {
  KouBarChart,
  KouBrandMark,
  KouButton,
  KouCard,
  KouChip,
  KouDataTable,
  KouDonutChart,
  KouFocalMetric,
  KouGauge,
  KouLineChart,
  KouMonochromeHeatmap,
  KouProgress,
  KouRadarChart,
  KouTimeline,
  type KouHeatLevel,
  type KouHeatmapRow
} from "@kou-ui/react";
import { DemoPage, formatNumber, Line, openDemo } from "../shared.js";
import { weekdayNames } from "../../i18n/dates.js";

const SERVICES = [
  { name: "网关", latency: 24, errors: 0.02, load: 46, ok: true },
  { name: "账户服务", latency: 38, errors: 0.05, load: 52, ok: true },
  { name: "搜索服务", latency: 186, errors: 1.8, load: 91, ok: false },
  { name: "消息队列", latency: 12, errors: 0, load: 33, ok: true },
  { name: "文件存储", latency: 64, errors: 0.08, load: 58, ok: true }
];

const WEEK: readonly KouHeatmapRow[] = weekdayNames().map(
  (label, row) => ({
    label,
    levels: Array.from({ length: 12 }, (_, col) => {
      const daytime = 5 - Math.abs(col - 6) * 0.8 - (row > 4 ? 1.6 : 0) + ((row * 5 + col * 3) % 3) * 0.5;
      return Math.max(1, Math.min(5, Math.round(daytime))) as KouHeatLevel;
    })
  })
);

/** A series that gains one simulated point every two seconds. */
function useLiveSeries(length: number, base: number) {
  const [state, setState] = useState(() => ({
    tick: length,
    values: Array.from({ length }, (_, i) => sample(i, base))
  }));
  useEffect(() => {
    const timer = window.setInterval(
      () =>
        setState((prev) => ({
          tick: prev.tick + 1,
          values: [...prev.values.slice(1), sample(prev.tick, base)]
        })),
      2000
    );
    return () => window.clearInterval(timer);
  }, [base]);
  return state.values;
}

function sample(i: number, base: number) {
  return Math.round(base + Math.sin(i / 3) * base * 0.18 + ((i * 37) % 23) * (base / 180));
}

const LIVE_LABELS = Array.from({ length: 30 }, (_, i) => (i === 29 ? "现在" : `${(29 - i) * 2} 秒前`));

export function MonitorPage() {
  const live = useLiveSeries(30, 1200);
  return (
    <DemoPage title="监控页" description="请求数每 2 秒更新一次，由页面模拟生成。">
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-x-10 gap-y-8">
        <KouCard
          title="实时请求"
          extra={<span className="text-lg font-semibold kou-tabular">{formatNumber(live[live.length - 1])} 次/秒</span>}
        >
          <KouLineChart title="每秒请求数" labels={LIVE_LABELS} series={[{ name: "请求数", values: live }]} height={300} area />
        </KouCard>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-x-10 gap-y-8">
          <KouCard title="系统负载">
            <KouGauge label="CPU" value={67} />
          </KouCard>
          <KouCard title="资源">
            <div className="space-y-4 text-[13px]">
              {[["内存", 72], ["磁盘", 48], ["带宽", 35]].map(([label, value]) => (
                <div key={label}>
                  <div className="pb-1">{label}</div>
                  <KouProgress label={String(label)} value={Number(value)} />
                </div>
              ))}
            </div>
          </KouCard>
        </div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-10 gap-y-8">
        <KouCard title="服务状态">
          <KouDataTable
            rows={SERVICES}
            getRowKey={(r) => r.name}
            columns={[
              { key: "name", header: "服务", render: (r) => <Line strong>{r.name}</Line> },
              { key: "latency", header: "延迟", align: "right", sortValue: (r) => r.latency, render: (r) => <Line>{r.latency} ms</Line> },
              { key: "errors", header: "错误率", align: "right", sortValue: (r) => r.errors, render: (r) => `${r.errors}%` },
              { key: "load", header: "负载", align: "right", sortValue: (r) => r.load, render: (r) => `${r.load}%` },
              { key: "ok", header: "状态", render: (r) => <KouChip alertDot={!r.ok}>{r.ok ? "正常" : "异常"}</KouChip> }
            ]}
          />
        </KouCard>
        <KouCard title="一周访问分布">
          <KouMonochromeHeatmap title="每格 2 小时" rows={WEEK} columnPrefix="时段 " caption="颜色越重，访问越多" />
        </KouCard>
      </div>
      <KouCard title="最近事件">
        <KouTimeline
          items={[
            { title: "搜索服务延迟超过 150 ms", text: "已通知值班人员", time: "17:42" },
            { title: "账户服务完成扩容", text: "实例从 4 个增加到 6 个", time: "16:10" },
            { title: "网关发布 v3.8.2", time: "14:05" }
          ]}
        />
      </KouCard>
    </DemoPage>
  );
}

const QUARTERS = ["一季度", "二季度", "三季度", "四季度"];

export function OverviewPage() {
  return (
    <DemoPage
      title="核心指标"
      description="先给结论，再给明细。适合汇报。"
      actions={<KouButton onClick={() => window.print()}>打印</KouButton>}
    >
      <KouCard>
        <KouFocalMetric
          caption="用户满意度"
          value="92.4"
          verdict="高于目标 90"
          verdictTone="neutral"
          summary="连续三个季度上升。响应速度贡献最大，文档完整度还有提升空间。"
          specs={[
            { label: "参与人数", value: "3,286" },
            { label: "推荐意愿", value: "68", note: "上季 61" },
            { label: "平均响应", value: "1.8 小时" },
            { label: "一次解决率", value: "86%", note: "目标 85%" }
          ]}
        />
      </KouCard>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-x-10 gap-y-8">
        <KouCard title="反馈处理" className="xl:col-span-2">
          <KouBarChart
            title="各季度反馈处理情况"
            labels={QUARTERS}
            stacked
            series={[
              { name: "当天解决", values: [420, 510, 640, 730] },
              { name: "三天内解决", values: [210, 190, 170, 150] },
              { name: "超过三天", values: [90, 70, 52, 38] }
            ]}
          />
        </KouCard>
        <KouCard title="能力评分">
          <KouRadarChart
            title="本季和上季的能力评分"
            labels={["速度", "质量", "文档", "支持", "易用"]}
            series={[
              { name: "本季", values: [92, 86, 64, 88, 80] },
              { name: "上季", values: [74, 82, 60, 76, 78] }
            ]}
          />
        </KouCard>
      </div>
      <KouCard title="季度目标">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-5 text-[13px]">
          {[["首次响应低于 2 小时", 100], ["文档覆盖全部功能", 64], ["每月发布一个版本", 83], ["问题关闭率 95%", 91]].map(
            ([label, value]) => (
              <div key={label}>
                <div className="pb-1.5">{label}</div>
                <KouProgress label={String(label)} value={Number(value)} />
              </div>
            )
          )}
        </div>
      </KouCard>
    </DemoPage>
  );
}

const REGIONS = ["华东", "华南", "华北", "西南", "华中", "西北"];

export function ScreenPage() {
  const live = useLiveSeries(30, 860);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="kou-shell kou-on-canvas min-h-dvh p-4 sm:p-6 flex flex-col gap-5">
      <header className="flex flex-wrap items-center gap-4">
        <span style={{ color: "var(--sh-indicator)" }}>
          <KouBrandMark size={26} />
        </span>
        <h1 className="text-2xl font-semibold">数据大屏</h1>
        <span className="text-[13px]" style={{ color: "var(--sh-muted)" }}>
          模拟数据
        </span>
        <time className="ml-auto text-xl kou-tabular">{now.toLocaleTimeString("zh-CN", { hour12: false })}</time>
        <KouButton
          icon={<Maximize size={14} />}
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen();
            else void document.documentElement.requestFullscreen?.();
          }}
        >
          全屏
        </KouButton>
        <KouButton icon={<X size={14} />} onClick={() => openDemo("analysis")}>
          退出
        </KouButton>
      </header>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[["今日访问", 28640 + live[29]], ["在线用户", live[29]], ["今日新增", 1286], ["累计用户", 482190]].map(([label, value]) => (
          <KouCard variant="boxed" key={label}>
            <div className="text-[13px]" style={{ color: "var(--ink-2)" }}>
              {label}
            </div>
            <div className="pt-1 text-3xl xl:text-5xl font-semibold kou-tabular">{formatNumber(Number(value))}</div>
          </KouCard>
        ))}
      </div>
      <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_2fr_1fr] gap-5">
        <div className="grid gap-4">
          <KouCard variant="boxed" title="设备">
            <KouDonutChart
              title="设备占比"
              data={[
                { label: "手机", value: 6230 },
                { label: "电脑", value: 4120 },
                { label: "平板", value: 980 }
              ]}
            />
          </KouCard>
          <KouCard variant="boxed" title="服务健康度">
            <KouGauge label="可用率" value={99} />
          </KouCard>
        </div>
        <div className="grid gap-4">
          <KouCard variant="boxed" title="在线用户">
            <KouLineChart title="在线用户数" labels={LIVE_LABELS} series={[{ name: "在线", values: live }]} height={280} area />
          </KouCard>
          <KouCard variant="boxed" title="各地区访问">
            <KouBarChart title="各地区访问量" labels={REGIONS} series={[{ name: "访问量", values: [8420, 6910, 5380, 3260, 2980, 1690] }]} height={240} />
          </KouCard>
        </div>
        <div className="grid gap-4">
          <KouCard variant="boxed" title="热门页面">
            <ol className="list-none space-y-4 text-[13px]">
              {["首页", "产品介绍", "帮助中心", "价格", "博客"].map((name, idx) => (
                <li key={name}>
                  <div className="pb-1 flex justify-between">
                    {name}
                    <span className="kou-tabular">{formatNumber(9200 - idx * 1530)}</span>
                  </div>
                  <KouProgress label={name} value={100 - idx * 17} showValue={false} />
                </li>
              ))}
            </ol>
          </KouCard>
          <KouCard variant="boxed" title="动态">
            <KouTimeline
              items={[
                { title: "华东节点扩容完成", time: "17:40" },
                { title: "访问量突破今日 25,000", time: "17:12" },
                { title: "新版首页上线", time: "15:30" }
              ]}
            />
          </KouCard>
        </div>
      </div>
    </div>
  );
}
