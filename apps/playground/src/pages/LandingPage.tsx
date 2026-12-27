import { useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Layers,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import {
  KouBrandMark,
  KouButton,
  KouChip,
  KouProgressRing,
  useKouTheme
} from "@kou-ui/react";
import type { PortalSection } from "../components/PortalNavbar.js";
import { LandingInteractiveStage } from "./LandingInteractiveStage.js";

export interface LandingPageProps {
  onNavigate: (section: PortalSection) => void;
  onJumpComponent: (compId: string) => void;
}

export function LandingPage({ onNavigate, onJumpComponent }: LandingPageProps) {
  const { seeds } = useKouTheme();
  const [copiedInstall, setCopiedInstall] = useState(false);

  const copyInstallCmd = () => {
    navigator.clipboard?.writeText("pnpm add @kou-ui/react @kou-ui/tokens");
    setCopiedInstall(true);
    window.setTimeout(() => setCopiedInstall(false), 1500);
  };

  return (
    <div style={{ backgroundColor: "var(--vp-bg)", color: "var(--ink-1)" }}>
      {/* 1. HERO SECTION */}
      <section
        className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center"
        style={{ borderBottom: "1px solid var(--rule)" }}
      >
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2.5">
            <KouChip mono alertDot>
              扣 · 皇 · 工
            </KouChip>
            <span className="text-xs font-mono" style={{ color: "var(--ink-2)" }}>
              AI 原生时代的企业级克制派设计体系
            </span>
          </div>

          <h1
            className="font-semibold tracking-tight leading-[1.14]"
            style={{ fontSize: "clamp(32px, 4.2vw, 52px)" }}
          >
            以京漆之克制，
            <br />
            扣重工之秩序。
          </h1>

          <p
            className="text-sm sm:text-base leading-relaxed max-w-xl"
            style={{ color: "var(--ink-2)" }}
          >
            <strong>kou_UI</strong> 融合京都古皇室漆器的典雅留白与现代重工仪表的精密刻度。专为根治多项目与
            AI 生成前端常见的「紫色霓虹渐变、四等分卡片套娃、五彩碎胶囊、小灰字泛滥」而生——仅凭{" "}
            <strong style={{ color: "var(--ink-1)" }}>3 颗种子色</strong>，确定性推演 35 项 WCAG
            高对比度语义变量与五阶单色墨韵。
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <KouButton
              variant="primary"
              icon={<ArrowRight size={14} />}
              onClick={() => onNavigate("components")}
            >
              浏览组件文档
            </KouButton>
            <KouButton variant="secondary" onClick={() => onNavigate("design")}>
              阅读设计理念
            </KouButton>
            <KouButton variant="secondary" onClick={() => onNavigate("theme-lab")}>
              三原色主题工坊
            </KouButton>
          </div>

          <div className="pt-2">
            <div
              className="inline-flex items-center gap-4 px-3.5 py-2 font-mono text-xs"
              style={{
                backgroundColor: "var(--vp-well)",
                border: "1px solid var(--rule-strong)",
                borderRadius: "var(--ctrl-radius)"
              }}
            >
              <span style={{ color: "var(--ink-3)" }}>$</span>
              <span>pnpm add @kou-ui/react @kou-ui/tokens</span>
              <button
                type="button"
                onClick={copyInstallCmd}
                className="inline-flex items-center gap-1 cursor-pointer opacity-75 hover:opacity-100"
                style={{ color: "var(--ink-1)" }}
              >
                {copiedInstall ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedInstall ? "已复制" : "复制"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Architectural Specimen Bento */}
        <div className="lg:col-span-6">
          <div
            className="kou-shell p-3 sm:p-4 overflow-hidden"
            style={{
              borderRadius: "14px",
              border: "1px solid var(--rule-strong)",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.14)"
            }}
          >
            <div className="flex items-center justify-between px-2 pb-3 text-xs font-mono">
              <span className="inline-flex items-center gap-2">
                <KouBrandMark size={14} />
                <span>kou_UI · 3-Seed Deterministic Engine</span>
              </span>
              <span style={{ color: "var(--sh-subtle)" }}>
                {seeds.sidebar} × {seeds.canvas} × {seeds.accent}
              </span>
            </div>

            <div
              className="p-5 sm:p-6 space-y-5"
              style={{
                backgroundColor: "var(--vp-bg)",
                color: "var(--ink-1)",
                borderRadius: "10px"
              }}
            >
              <div
                className="flex flex-wrap items-end justify-between gap-4 pb-4"
                style={{ borderBottom: "1px solid var(--rule)" }}
              >
                <div>
                  <div className="text-xs" style={{ color: "var(--ink-2)" }}>
                    非对称主焦点锚点（3 秒直达核心判断）
                  </div>
                  <div className="flex items-baseline gap-3 mt-1">
                    <span className="font-mono font-semibold kou-tabular text-4xl">
                      100
                    </span>
                    <span className="text-xs font-mono" style={{ color: "var(--ink-2)" }}>
                      / 100 · WCAG AA/AAA 对比度实测通过
                    </span>
                  </div>
                </div>
                <KouButton
                  variant="primary"
                  size="sm"
                  onClick={() => onNavigate("theme-lab")}
                >
                  唯一实心主印记
                </KouButton>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">自动派生五阶单色墨韵 (--h1 ~ --h5)</span>
                  <span className="font-mono" style={{ color: "var(--ink-3)" }}>
                    零彩虹噪音
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {([1, 2, 3, 4, 5] as const).map((lvl) => (
                    <div
                      key={lvl}
                      className="h-9 flex items-end p-1.5 font-mono text-xs"
                      style={{
                        backgroundColor: `var(--h${lvl})`,
                        borderRadius: "var(--ctrl-radius)",
                        color: lvl >= 4 ? "var(--accent-fg)" : "var(--ink-1)"
                      }}
                    >
                      --h{lvl}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <KouChip mono alertDot>
                    朱砂印点
                  </KouChip>
                  <KouChip mono>1px 墨线签</KouChip>
                  <span className="inline-flex items-center gap-1.5 font-mono pl-1">
                    <KouProgressRing value={92} size={15} /> 92%
                  </span>
                </div>
                <span className="font-mono" style={{ color: "var(--ink-3)" }}>
                  tabular-nums · ≥12px
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. THREE PILLARS */}
      <section
        className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 space-y-8"
        style={{ borderBottom: "1px solid var(--rule)" }}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono" style={{ color: "var(--ink-3)" }}>
              DESIGN PHILOSOPHY
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">
              三字立骨：扣 · 皇 · 工
            </h2>
          </div>
          <KouButton variant="link" onClick={() => onNavigate("design")}>
            查看完整设计价值观与色彩推导公式 →
          </KouButton>
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-3"
          style={{
            borderTop: "1px solid var(--rule-strong)",
            borderBottom: "1px solid var(--rule-strong)"
          }}
        >
          {[
            {
              kanji: "扣",
              phonetic: "KOU · STRUCTURAL INTERLOCK",
              title: "榫卯咬合，三色锁全局",
              body: "取自创作者之名「扣子」与木作榫卯。外层深漆托盘与内嵌悬浮白纸严丝合缝；仅靠侧栏、画布、主印记 3 颗种子色，用数学公式锁死全站 35 个语义变量，多人与外包协作绝不走样。"
            },
            {
              kanji: "皇",
              phonetic: "KŌ · KYOTO IMPERIAL RESTRAINT",
              title: "京漆奉书，唯一朱砂印",
              body: "汲取京都古皇室器物的漆黑（#111317）、奉书白（#ffffff）与禁色朱砂（#b83b2a）。全屏仅主操作按钮可着实心主色，彻底废除红黄绿彩色碎胶囊（Badge Soup），留白自生威严。"
            },
            {
              kanji: "工",
              phonetic: "KŌ · INDUSTRIAL CALIBRATION",
              title: "重工刻度，诚实高密度",
              body: "传承精密仪器与瑞士网格底蕴：全局数字强制 tabular-nums 等宽对齐，非对称 56px 主读数替代平庸四等分卡片，无竖框台账与 1.5px 几何线性图标让每一像素服务于真实工程决策。"
            }
          ].map((pillar, idx) => (
            <div
              key={pillar.kanji}
              className="py-7 md:px-7 space-y-3"
              style={{
                borderLeft: idx > 0 ? "1px solid var(--rule)" : "none",
                paddingLeft: idx === 0 ? "0" : undefined
              }}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-semibold tracking-tight">
                  {pillar.kanji}
                </span>
                <span className="font-mono text-xs" style={{ color: "var(--ink-3)" }}>
                  {pillar.phonetic}
                </span>
              </div>
              <div className="text-base font-semibold">{pillar.title}</div>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3 & 4. INTERACTIVE THEME STAGE & ANTI-SLOP CONTRAST */}
      <LandingInteractiveStage
        onNavigate={onNavigate}
        onJumpComponent={onJumpComponent}
      />

      {/* 5. ECOSYSTEM FOOTER */}
      <footer className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <KouBrandMark size={16} />
            <span>kou_UI（扣 · 皇 · 工）</span>
          </div>
          <p className="leading-relaxed" style={{ color: "var(--ink-2)" }}>
            京都古皇室克制美学 × 现代重工精密刻度。MIT 开源协议，零运行时冗余。
          </p>
        </div>

        <div className="space-y-2">
          <div className="font-semibold">设计体系</div>
          <div className="space-y-1.5" style={{ color: "var(--ink-2)" }}>
            <div>
              <button type="button" onClick={() => onNavigate("design")} className="cursor-pointer hover:underline">
                扣 · 皇 · 工 设计价值观
              </button>
            </div>
            <div>
              <button type="button" onClick={() => onNavigate("design")} className="cursor-pointer hover:underline">
                三原色 WCAG 推导算法
              </button>
            </div>
            <div>
              <button type="button" onClick={() => onNavigate("theme-lab")} className="cursor-pointer hover:underline">
                16×10×12 实时主题工坊
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-semibold">核心软件包</div>
          <div className="space-y-1.5 font-mono" style={{ color: "var(--ink-2)" }}>
            <div className="flex items-center gap-1.5">
              <Layers size={12} /> @kou-ui/tokens (0 deps)
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck size={12} /> @kou-ui/react (React 18/19)
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles size={12} /> skills/kou-ui/SKILL.md
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-semibold">AI 原生研发支持</div>
          <p className="leading-relaxed" style={{ color: "var(--ink-2)" }}>
            原生适配 DeepSeek Harness (<code>dsh</code>)、Antigravity、Claude Code 与 Cursor，一键锁死团队前端产出品质。
          </p>
        </div>
      </footer>
    </div>
  );
}
