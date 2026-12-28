import { useState } from "react";
import { ChartColumn, LayoutDashboard, Settings2, Table2 } from "lucide-react";
import {
  KouFocalMetric,
  KouMonochromeHeatmap,
  KouSidebar,
  KouTrendChart,
  KouViewportHeader,
  type KouHeatmapRow,
  type KouTrendPoint
} from "@kou-ui/react";
import { compactNumber, monthNames } from "../i18n/dates.js";

const OUTPUT = [42, 48, 45, 53, 58, 55, 63, 68, 66, 74, 79, 86];

const TREND: readonly KouTrendPoint[] = OUTPUT.map((value, idx) => ({
  label: monthNames()[idx],
  primary: value,
  readout: `${monthNames()[idx]} · ${compactNumber(value * 10000)}`
}));

const ACTIVITY: readonly KouHeatmapRow[] = [
  { label: "首页", levels: [2, 2, 3, 3, 4, 4, 5, 5] },
  { label: "产品", levels: [1, 2, 2, 3, 3, 4, 4, 5] },
  { label: "文档", levels: [1, 1, 2, 2, 3, 2, 3, 4] },
  { label: "博客", levels: [1, 1, 1, 2, 1, 2, 2, 2] }
];

const NAV_ITEMS = [
  { id: "overview", label: "总览", icon: <LayoutDashboard size={15} /> },
  { id: "analysis", label: "分析", icon: <ChartColumn size={15} /> },
  { id: "list", label: "列表", icon: <Table2 size={15} /> },
  { id: "settings", label: "设置", icon: <Settings2 size={15} /> }
];

/** A small sample app built only from kou_UI components. All data is made up. */
export function AppPreview() {
  const [active, setActive] = useState("overview");

  return (
    <div
      className="kou-shell flex overflow-hidden"
      style={{ borderRadius: "12px", border: "1px solid var(--rule-strong)", backgroundClip: "padding-box" }}
    >
      <div className="hidden lg:flex shrink-0">
        <KouSidebar
          items={NAV_ITEMS}
          activeId={active}
          onSelect={setActive}
        />
      </div>
      <div className="flex-1 min-w-0 kou-viewport">
        <KouViewportHeader
          title={NAV_ITEMS.find((item) => item.id === active)?.label ?? "总览"}
          secondaryActions={[{ label: "导出", onClick: () => {} }]}
        />
        <div className="p-6 sm:p-8 space-y-8">
          <KouFocalMetric
            caption="用户满意度"
            value="92.4"
            verdict="达到目标"
            verdictTone="neutral"
            summary="比上月提高 1.2 个百分点。"
            specs={[
              { label: "今日访问", value: "12,480" },
              { label: "任务完成率", value: "86.2%" },
              { label: "平均响应", value: "1.8 小时" }
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <KouTrendChart title="月访问量" primaryLegend="万次" points={TREND} />
            <KouMonochromeHeatmap title="页面热度" rows={ACTIVITY} caption="近 8 周" />
          </div>
        </div>
      </div>
    </div>
  );
}
