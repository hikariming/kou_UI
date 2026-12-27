import {
  KouFocalMetric,
  KouForensicsSplit,
  KouMonochromeHeatmap,
  KouTrendChart
} from "@kou-ui/react";
import {
  DEMO_FORENSICS_ITEMS,
  DEMO_HEATMAP_ROWS,
  DEMO_TREND_POINTS
} from "../../demo-data.js";

const TREND = DEMO_TREND_POINTS.map((point) => ({
  ...point,
  readout: `${point.label} · 健康分 ${point.secondary} · 膨胀 ${point.primary}`
}));

/** One focal score, its trend, then the work queue with evidence. No cards. */
export function QualityPage() {
  return (
    <div className="pt-2">
      <h1 className="sr-only">质量总览</h1>
      <KouFocalMetric
        caption="当前综合健康分（满分 100 · 上线准入线 80）"
        value="23"
        verdict="高危 · 较上月下降 12 分"
        verdictTone="alert"
        summary={
          <>
            代码总量达到 <strong style={{ color: "var(--ink-1)" }}>62.4 万行</strong>
            ，检出 286 处高危问题。建议先停止往大文件里加代码，优先处理后端的循环查库。
          </>
        }
        specs={[
          { label: "架构得分", value: "27 / 100", note: "7 套中间件" },
          { label: "超过 500 行的文件", value: "202 个", note: "最长 7,906 行" },
          { label: "吞错与数据库隐患", value: "2,434 处", note: "循环查库 101 处" },
          { label: "合并冲突占比", value: "27.5%", note: "每 3.6 次 1 次" }
        ]}
      />
      <section className="py-8 grid grid-cols-1 xl:grid-cols-12 gap-8">
        <div className="xl:col-span-7 min-w-0">
          <KouTrendChart
            title="12 周走势"
            primaryLegend="膨胀指数"
            secondaryLegend="健康分"
            points={TREND}
          />
        </div>
        <div className="xl:col-span-5 min-w-0">
          <KouMonochromeHeatmap
            title="模块改动冲突"
            rows={DEMO_HEATMAP_ROWS}
            caption="颜色越重，冲突越多"
          />
        </div>
      </section>
      <div className="py-8" style={{ borderTop: "1px solid var(--rule)" }}>
        <KouForensicsSplit
          queueTitle="优先处理（点一行查看代码）"
          items={DEMO_FORENSICS_ITEMS}
        />
      </div>
    </div>
  );
}
