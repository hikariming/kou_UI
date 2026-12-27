import { useState } from "react";
import { Palette } from "lucide-react";
import {
  KouButton,
  KouChip,
  KouFocalMetric,
  KouForensicsSplit,
  KouMonochromeHeatmap,
  KouSegmented,
  KouTrendChart,
  useKouTheme
} from "@kou-ui/react";
import {
  DEMO_FORENSICS_ITEMS,
  DEMO_HEATMAP_ROWS,
  DEMO_TREND_POINTS
} from "../demo-data.js";
import type { PortalSection } from "../components/PortalNavbar.js";

const CURATED_SHOWCASE_THEMES = [
  { name: "京漆朱印 (官方 I)", sidebar: "#111317", canvas: "#ffffff", accent: "#b83b2a" },
  { name: "重工蓝印 (官方 II)", sidebar: "#0c1726", canvas: "#f6f8fb", accent: "#1f5573" },
  { name: "玄铁金继 (官方 III)", sidebar: "#08090b", canvas: "#17191e", accent: "#c88723" },
  { name: "深林冷杉 × 青瓷", sidebar: "#0f1f1a", canvas: "#f3f7f5", accent: "#1d6148" },
  { name: "松烟暖黑 × 和纸", sidebar: "#181614", canvas: "#fbfaf6", accent: "#a64b2a" },
  { name: "纯墨极黑 × 银墨", sidebar: "#08090b", canvas: "#111215", accent: "#e5e7eb" }
] as const;

export interface LandingInteractiveStageProps {
  onNavigate: (section: PortalSection) => void;
  onJumpComponent: (compId: string) => void;
}

export function LandingInteractiveStage({
  onNavigate,
  onJumpComponent
}: LandingInteractiveStageProps) {
  const { seeds, updateSeeds } = useKouTheme();
  const [stageMode, setStageMode] = useState<"dashboard" | "components">("dashboard");
  const [compareMode, setCompareMode] = useState<"kou" | "slop">("kou");

  return (
    <>
      <section
        className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 space-y-6"
        style={{ borderBottom: "1px solid var(--rule)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">
              定制主题，一秒换骨
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: "var(--ink-2)" }}>
              点击下方任意大师色卡，实时预览整套企业级大盘、折线图、单色热力图与源码取证台的同步变奏。
            </p>
          </div>

          <KouSegmented
            value={stageMode}
            onChange={setStageMode}
            options={[
              { value: "dashboard", label: "实战治理大盘" },
              { value: "components", label: "核心组件速览" }
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CURATED_SHOWCASE_THEMES.map((item) => {
            const active =
              seeds.sidebar.toLowerCase() === item.sidebar &&
              seeds.canvas.toLowerCase() === item.canvas &&
              seeds.accent.toLowerCase() === item.accent;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() =>
                  updateSeeds({
                    sidebar: item.sidebar,
                    canvas: item.canvas,
                    accent: item.accent
                  })
                }
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs cursor-pointer transition-colors"
                style={{
                  borderRadius: "var(--ctrl-radius)",
                  border: active
                    ? "1.5px solid var(--ink-1)"
                    : "1px solid var(--rule-strong)",
                  backgroundColor: active ? "var(--vp-well)" : "transparent",
                  fontWeight: active ? 600 : 400
                }}
              >
                <span className="inline-flex items-center -space-x-1">
                  <span
                    className="w-3 h-3 rounded-full border border-black/20"
                    style={{ backgroundColor: item.sidebar }}
                  />
                  <span
                    className="w-3 h-3 rounded-full border border-black/20"
                    style={{ backgroundColor: item.canvas }}
                  />
                  <span
                    className="w-3 h-3 rounded-full border border-black/20"
                    style={{ backgroundColor: item.accent }}
                  />
                </span>
                <span>{item.name}</span>
              </button>
            );
          })}
          <KouButton
            variant="ghost"
            size="sm"
            icon={<Palette size={13} />}
            onClick={() => onNavigate("theme-lab")}
          >
            打开 16×10×12 全量配盘 →
          </KouButton>
        </div>

        <div
          className="p-6 sm:p-8 space-y-8"
          style={{
            border: "1px solid var(--rule-strong)",
            borderRadius: "var(--panel-radius)",
            backgroundColor: "var(--vp-bg)"
          }}
        >
          {stageMode === "dashboard" ? (
            <>
              <KouFocalMetric
                caption="当前综合健康分（满分 100 · 上线准入线 80）"
                value={23}
                verdict="高危阻断 · 较上月下滑 12 分"
                summary="三端代码总量达 62.4 万行（超出同类系统合理基线 5.9 倍），检出 286 处阻断级吞错与同步阻塞隐患。"
                specs={[
                  { label: "10x 架构测绘得分", value: "27 / 100", note: "7 套中间件割裂" },
                  { label: "≥ 500 行超大文件", value: "202 个", note: "最高 7,906 行" },
                  { label: "吞错与数据库隐患", value: "2,434 处", note: "SQL/N+1 101 处" },
                  { label: "多人合码撞车率", value: "27.5%", note: "每 3.6 次撞车 1 次" }
                ]}
              />
              <div
                className="grid grid-cols-1 xl:grid-cols-12 gap-8 pb-7"
                style={{ borderBottom: "1px solid var(--rule)" }}
              >
                <div className="xl:col-span-7">
                  <KouTrendChart
                    title="12 周代码膨胀与健康度走势"
                    primaryLegend="注水膨胀率"
                    secondaryLegend="健康分"
                    points={DEMO_TREND_POINTS}
                  />
                </div>
                <div className="xl:col-span-5">
                  <KouMonochromeHeatmap
                    title="模块改动撞车热力分布"
                    rows={DEMO_HEATMAP_ROWS}
                  />
                </div>
              </div>
              <KouForensicsSplit items={DEMO_FORENSICS_ITEMS} />
            </>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { id: "button", title: "Button 唯一主印记按钮", desc: "全视图唯一实心主色约束，支持快捷键角标与四种墨阶退避态。" },
                { id: "app-shell", title: "AppShell 黑漆悬浮壳层", desc: "外层京漆深托盘 + 悬浮圆角纸面视口 + 62px 极窄折叠图标栏。" },
                { id: "focal-metric", title: "FocalMetric 非对称主锚点", desc: "56px 主态势读数统领左上方，彻底取代呆板的四等分 KPI 卡片排。" },
                { id: "heatmap", title: "MonochromeHeatmap 单色热力", desc: "零第三方库，由唯一主色自动混合推导五阶单色墨韵矩阵。" },
                { id: "forensics", title: "ForensicsSplit 主从取证台", desc: "Linear 风格单色任务行与右侧高亮源码取证面板实时联动。" },
                { id: "command-dialog", title: "CommandDialog ⌘K 指令舱", desc: "全局键盘上下导航、主题瞬切与模块秒跳指令中心。" }
              ].map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onJumpComponent(card.id)}
                  className="kou-well p-5 text-left space-y-2 cursor-pointer transition-opacity hover:opacity-90"
                >
                  <div
                    className="flex items-center justify-between text-xs font-mono"
                    style={{ color: "var(--ink-3)" }}
                  >
                    <span>@kou-ui/react</span>
                    <span>查看 API →</span>
                  </div>
                  <div className="text-sm font-semibold">{card.title}</div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--ink-2)" }}>
                    {card.desc}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section
        className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 space-y-6"
        style={{ borderBottom: "1px solid var(--rule)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight">
              为什么传统 AI 生成的后台一眼廉价？
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: "var(--ink-2)" }}>
              切换对比「典型 AI 模板塑料风」与「kou_UI 克制秩序风」在相同业务信息下的视觉信噪比。
            </p>
          </div>
          <KouSegmented
            value={compareMode}
            onChange={setCompareMode}
            options={[
              { value: "kou", label: "✓ kou_UI 克制重构版" },
              { value: "slop", label: "✕ 常见 AI 塑料套娃版（反例）" }
            ]}
          />
        </div>

        {compareMode === "kou" ? (
          <div className="kou-well p-6 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">
                ✓ kou_UI 做法：单一视觉焦点 + 1px 墨线分隔 + 唯一朱印主按钮
              </span>
              <KouChip mono>信噪比提升 3.4x</KouChip>
            </div>
            <KouFocalMetric
              caption="月度核心服务可用率"
              value="99.98%"
              verdict="符合金融级 SLA 基线"
              verdictTone="neutral"
              summary="砍掉多余的外层卡片套卡片、彩色底药丸和解释性小灰字，管理者 3 秒内看清核心读数与右侧 3 项关键规格。"
              specs={[
                { label: "P99 响应延迟", value: "38 ms", note: "基线 < 80ms" },
                { label: "阻断级慢查询", value: "0 处", note: "本周已清零" },
                { label: "实名审计覆盖", value: "100%", note: "SHA-256 令牌" }
              ]}
            />
          </div>
        ) : (
          <div
            className="p-6 space-y-4"
            style={{
              border: "2px dashed var(--rule-strong)",
              borderRadius: "var(--panel-radius)",
              opacity: 0.88
            }}
          >
            <div className="text-xs font-mono" style={{ color: "var(--mark-alert)" }}>
              ✕ 典型反例：4 个等宽小盒子抢夺视线 + 满屏彩色胶囊 + 每个标题下面跟一行废话小灰字 + 3 个实心彩色按钮打架
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {["服务可用率 99.98%", "P99 延迟 38ms", "慢查询 0 处", "审计覆盖 100%"].map((txt) => (
                <div
                  key={txt}
                  className="p-4 space-y-2"
                  style={{
                    border: "1px solid var(--rule-strong)",
                    borderRadius: "12px"
                  }}
                >
                  <div className="text-xs font-semibold">{txt}</div>
                  <div className="text-xs opacity-55">
                    这里总有一行毫无信息量的灰色解释副标题文字...
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
