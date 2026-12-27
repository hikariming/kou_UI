import { useState } from "react";
import { Compass, Layers, ShieldAlert, Terminal } from "lucide-react";
import {
  KouFocalMetric,
  KouForensicsSplit,
  KouMonochromeHeatmap,
  KouSidebar,
  KouThemeStudio,
  KouTrendChart,
  KouViewportHeader
} from "@kou-ui/react";
import {
  DEMO_FORENSICS_ITEMS,
  DEMO_HEATMAP_ROWS,
  DEMO_TREND_POINTS
} from "../demo-data.js";

export function ThemeLabPage({ onOpenCommand }: { onOpenCommand: () => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const [activeMenu, setActiveMenu] = useState("posture");

  return (
    <div
      className="min-h-[calc(100vh-56px)] py-6 px-4 sm:px-8 space-y-6"
      style={{ backgroundColor: "var(--vp-bg)", color: "var(--ink-1)" }}
    >
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* 16 x 10 x 12 Full Configurator */}
        <KouThemeStudio defaultExpanded={true} />

        {/* Full Embedded AppShell Stage Preview */}
        <div
          className="kou-shell flex flex-col lg:flex-row overflow-hidden min-h-[740px]"
          style={{
            borderRadius: "14px",
            border: "1px solid var(--rule-strong)"
          }}
        >
          <KouSidebar
            brandName="SlopWard"
            brandSubtitle="kou_UI 样板工程"
            navSectionLabel="工程治理台账"
            items={[
              { id: "posture", label: "质量态势", icon: <Compass size={15} />, badge: 23 },
              { id: "arch", label: "10x 架构测绘", icon: <Layers size={15} />, badge: 27 },
              { id: "queue", label: "治理队列", icon: <ShieldAlert size={15} />, badge: 286 },
              { id: "cli", label: "连接器与日志", icon: <Terminal size={15} />, badge: 14 }
            ]}
            activeId={activeMenu}
            onSelect={setActiveMenu}
            workspacesLabel="纳管子仓"
            workspaces={[
              { id: "back", name: "order-core", score: 12 },
              { id: "front", name: "portal-web", score: 17 },
              { id: "ai", name: "agent-runtime", score: 40 }
            ]}
            searchPlaceholder="检索或换肤..."
            onOpenCommand={onOpenCommand}
            collapsed={collapsed}
            onToggleCollapsed={() => setCollapsed((c) => !c)}
            userInitial="扣"
            userLabel="扣子 · ARCHITECT"
            statusText="CLI ONLINE"
          />

          <div className="flex-1 min-w-0 kou-viewport flex flex-col">
            <KouViewportHeader
              category="研发质量台账"
              title="三端全量体检（实时换肤沙箱）"
              meta="SHA-256 实名令牌"
              secondaryActions={[
                {
                  label: collapsed ? "展开侧栏" : "折叠侧栏",
                  shortcut: "B",
                  onClick: () => setCollapsed((c) => !c)
                }
              ]}
              primaryAction={{
                label: "签发审计简报",
                shortcut: "⌘E",
                onClick: onOpenCommand
              }}
            />

            <div className="p-6 sm:p-8 space-y-8">
              <KouFocalMetric
                caption="当前综合健康分（满分 100 · 上线准入线 80）"
                value={23}
                verdict="高危阻断 · 较上月下滑 12 分"
                summary="上方任意修改侧栏漆底、纸面画布、唯一主印记色或圆角/接合模式，本完整企业级沙箱的所有表面、文字对比度与单色五阶热力图均实时同步重算。"
                specs={[
                  { label: "10x 架构测绘得分", value: "27 / 100", note: "7 套中间件割裂" },
                  { label: "≥ 500 行超大文件积压", value: "202 个", note: "最高 7,906 行" },
                  { label: "吞错逃逸与数据库隐患", value: "2,434 处", note: "含 SQL/N+1 101 处" },
                  { label: "多人合码撞车提交占比", value: "27.5%", note: "每 3.6 次撞车 1 次" }
                ]}
              />

              <section
                className="grid grid-cols-1 xl:grid-cols-12 gap-8 pb-7"
                style={{ borderBottom: "1px solid var(--rule)" }}
              >
                <div className="xl:col-span-7 min-w-0">
                  <KouTrendChart
                    title="12 周代码膨胀与健康度走势"
                    primaryLegend="注水膨胀率"
                    secondaryLegend="健康分"
                    points={DEMO_TREND_POINTS}
                  />
                </div>
                <div className="xl:col-span-5 min-w-0">
                  <KouMonochromeHeatmap
                    title="模块改动撞车热力分布"
                    rows={DEMO_HEATMAP_ROWS}
                  />
                </div>
              </section>

              <KouForensicsSplit items={DEMO_FORENSICS_ITEMS} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
