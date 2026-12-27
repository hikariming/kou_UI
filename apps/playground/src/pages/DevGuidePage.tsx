import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { KouButton, KouChip } from "@kou-ui/react";
import {
  DocThreeColumnLayout,
  type DocSidebarGroup,
  type DocTocAnchor
} from "../components/DocLayout.js";

type GuideChapter = "quickstart" | "react-guide" | "vue-guide" | "ai-skill";

const GUIDE_GROUPS: readonly DocSidebarGroup[] = [
  {
    groupTitle: "研发接入指南",
    items: [
      { id: "quickstart", label: "快速安装与架构", enLabel: "Setup" },
      { id: "react-guide", label: "React 19 / Next.js", badge: "官方组件" },
      { id: "vue-guide", label: "Vue 3 / Nuxt / 原生", badge: "Tokens" }
    ]
  },
  {
    groupTitle: "AI 原生工程护栏",
    items: [
      { id: "ai-skill", label: "AI Agent 规范包", badge: "SKILL.md" }
    ]
  }
];

const INSTALL_CODE = `# 1. 安装核心零依赖主题引擎与 React 组件库
pnpm add @kou-ui/tokens @kou-ui/react

# 2. 若在 Vue 3 / Nuxt / 原生 HTML 项目中使用，仅需安装 tokens 包：
pnpm add @kou-ui/tokens`;

const REACT_FULL_CODE = `import "@kou-ui/tokens/styles.css";
import {
  KouThemeProvider,
  KouAppShell,
  KouViewportHeader,
  KouFocalMetric,
  KouTrendChart,
  KouForensicsSplit
} from "@kou-ui/react";

export default function GovernanceApp() {
  return (
    // 默认加载「京漆朱印」(#111317 x #ffffff x #b83b2a)，自动持久化至 localStorage
    <KouThemeProvider defaultTheme="kyoto-vermilion">
      <KouAppShell
        sidebar={{
          brandName: "SlopWard",
          brandSubtitle: "扣 · 皇 · 工",
          items: [
            { id: "posture", label: "质量态势", icon: <GaugeIcon />, badge: 23 },
            { id: "queue", label: "治理队列", icon: <ListIcon />, badge: 286 }
          ],
          activeId: "posture",
          onSelect: (id) => console.log("navigate:", id)
        }}
      >
        <KouViewportHeader
          category="研发质量台账"
          title="三端全量体检"
          secondaryActions={[{ label: "双模扫描", shortcut: "S", onClick: runScan }]}
          primaryAction={{ label: "签发审计简报", shortcut: "⌘E", onClick: exportPdf }}
        />

        <div className="p-8 space-y-8">
          <KouFocalMetric
            caption="当前综合健康分（准入线 80）"
            value={96}
            verdict="符合部门强制规范"
            verdictTone="neutral"
            summary="全部子仓库单文件均低于 400 行，零显式 any 与静默吞错。"
            specs={[
              { label: "10x 架构测绘分", value: "92 / 100", note: "边界清晰" },
              { label: "数据库慢查隐患", value: "0 处", note: "无 SELECT *" }
            ]}
          />
        </div>
      </KouAppShell>
    </KouThemeProvider>
  );
}`;

const VUE_FULL_CODE = `<!-- Vue 3 Composition API (App.vue) -->
<script setup lang="ts">
import { onMounted, ref } from "vue";
import "@kou-ui/tokens/styles.css";
import { applyThemeVariables, getOfficialTheme } from "@kou-ui/tokens";

const shellRef = ref<HTMLElement | null>(null);

function switchTheme(id: "kyoto-vermilion" | "imperial-prussian" | "graphite-amber") {
  if (!shellRef.value) return;
  applyThemeVariables(shellRef.value, getOfficialTheme(id).seeds);
}

onMounted(() => switchTheme("kyoto-vermilion"));
</script>

<template>
  <div ref="shellRef" class="kou-root kou-shell min-h-screen flex">
    <aside class="w-[236px] p-3.5">
      <button class="kou-nav-item is-active w-full px-2.5 py-1.5 text-left text-xs">
        质量态势
      </button>
    </aside>
    <main class="flex-1 kou-viewport p-8">
      <div class="flex items-center justify-between pb-4" style="border-bottom: 1px solid var(--rule)">
        <h1 class="text-sm font-semibold">跨框架共享 kou_UI 视觉底座</h1>
        <!-- 全屏唯一实心主印记按钮 -->
        <button class="kou-btn-primary px-3.5 py-1.5 text-xs" @click="switchTheme('imperial-prussian')">
          切换重工蓝印
        </button>
      </div>
    </main>
  </div>
</template>`;

const AI_SKILL_PROMPT = `# kou_UI Frontend Guardrail Rules (Drop into SKILL.md / CLAUDE.md / .cursorrules)

When building or modifying any frontend page in this repository, you MUST use \`@kou-ui/react\` and \`@kou-ui/tokens\` and strictly obey these 6 rules:

1. **Sole Filled Primary CTA**: At most ONE \`<KouButton variant="primary">\` per view header. All other buttons MUST use \`variant="secondary"\` (1px hairline ink border) or \`variant="ghost"\`.
2. **Zero Confetti Badge Soup**: Never use pastel red/yellow/green/blue background pills. Use \`<KouChip mono alertDot={isCritical}>\` and \`<KouProgressRing value={score} />\`.
3. **Asymmetric Focal Metric**: Never build 3-4 equal-width KPI boxes at the top of a dashboard. Always use \`<KouFocalMetric>\` (56px primary focal number on the left + hairline calibration spec ledger on the right).
4. **Monochrome Data-Ink Charts**: Use \`<KouTrendChart>\` and \`<KouMonochromeHeatmap>\` (which auto-derive \`--h1\`..\`--h5\` from \`--accent\`). Never introduce rainbow chart colors.
5. **No Box-in-Box & >=12px Floor**: Minimum font size is \`12px\` (\`text-xs\`). Do not add gray explanatory subtitle spam under every heading. Separate sections with \`1px solid var(--rule)\` or a single \`.kou-well\`.
6. **Engineering Hygiene**: Use \`.kou-tabular\` (\`tabular-nums\`) on all numbers, zero \`any\`, and keep every component file <= 400 lines.`;

function CopyCodeBlock({ code, id }: { code: string; id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex justify-end">
        <KouButton
          variant="secondary"
          size="sm"
          icon={copied ? <Check size={12} /> : <Copy size={12} />}
          onClick={() => {
            navigator.clipboard?.writeText(code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1400);
          }}
        >
          {copied ? "已复制 ✓" : `复制 ${id}`}
        </KouButton>
      </div>
      <pre className="kou-code p-4 font-mono text-xs whitespace-pre-wrap break-words overflow-x-auto leading-6 m-0">
        {code}
      </pre>
    </div>
  );
}

export function DevGuidePage() {
  const [chapter, setChapter] = useState<GuideChapter>("quickstart");

  const tocMap: Record<GuideChapter, readonly DocTocAnchor[]> = {
    quickstart: [
      { id: "qs-arch", label: "双层解耦包架构" },
      { id: "qs-install", label: "安装命令" }
    ],
    "react-guide": [{ id: "rg-usage", label: "完整应用骨架示例" }],
    "vue-guide": [{ id: "vg-usage", label: "Vue 3 组合式接入" }],
    "ai-skill": [{ id: "ai-prompt", label: "一键复制 AI 护栏规范" }]
  };

  return (
    <DocThreeColumnLayout
      groups={GUIDE_GROUPS}
      activeItemId={chapter}
      onSelectItem={(id) => setChapter(id as GuideChapter)}
      tocAnchors={tocMap[chapter]}
    >
      {chapter === "quickstart" ? (
        <article className="space-y-7">
          <header className="space-y-3 pb-6" style={{ borderBottom: "1px solid var(--rule)" }}>
            <div className="text-xs font-mono" style={{ color: "var(--ink-3)" }}>
              研发接入 / ARCHITECTURE
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              快速安装与双层解耦架构
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              为了解决部门内 React、Next.js 与 Vue 3 多技术栈并存的现实痛点，<code>kou_UI</code> 采用<strong>「底层零依赖 CSS/TS 推导引擎 + 上层框架组件包」</strong>双层架构。
            </p>
          </header>

          <section id="qs-arch" className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs scroll-mt-20">
            <div className="kou-well p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-sm">@kou-ui/tokens</span>
                <KouChip mono>0 Dependencies</KouChip>
              </div>
              <p className="leading-relaxed" style={{ color: "var(--ink-2)" }}>
                包含 WCAG 2.1 色彩数学库、三原色推导函数 <code>createThemeTokens()</code>、三套官方预设及跨框架 <code>styles.css</code>。任何 Web 技术栈均可直接使用。
              </p>
            </div>
            <div className="kou-well p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-sm">@kou-ui/react</span>
                <KouChip mono>React 18 / 19</KouChip>
              </div>
              <p className="leading-relaxed" style={{ color: "var(--ink-2)" }}>
                提供 14 个高定企业级组件（黑漆壳层、可折叠图标栏、非对称 56px 主读数、单色热力图、趋势图、源码取证台、⌘K 指令面板与实时调色台）。
              </p>
            </div>
          </section>

          <section id="qs-install" className="space-y-2 scroll-mt-20">
            <h2 className="text-lg font-semibold">安装命令</h2>
            <CopyCodeBlock code={INSTALL_CODE} id="安装指令" />
          </section>
        </article>
      ) : null}

      {chapter === "react-guide" ? (
        <article className="space-y-6">
          <header className="space-y-2 pb-5" style={{ borderBottom: "1px solid var(--rule)" }}>
            <h1 className="text-2xl font-semibold tracking-tight">
              React 19 / Next.js 标准接入模板
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: "var(--ink-2)" }}>
              30 秒搭建一套带京漆侧边栏、悬浮奉书视口与实名审计台账的企业级后台骨架：
            </p>
          </header>
          <section id="rg-usage" className="scroll-mt-20">
            <CopyCodeBlock code={REACT_FULL_CODE} id="React 模板" />
          </section>
        </article>
      ) : null}

      {chapter === "vue-guide" ? (
        <article className="space-y-6">
          <header className="space-y-2 pb-5" style={{ borderBottom: "1px solid var(--rule)" }}>
            <h1 className="text-2xl font-semibold tracking-tight">
              Vue 3 / Nuxt / 原生 HTML 共享视觉底座
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: "var(--ink-2)" }}>
              直接引入 <code>@kou-ui/tokens/styles.css</code> 并调用 <code>applyThemeVariables()</code>，即可让存量 Vue 3 项目拥有完全一致的京漆朱印主题与 <code>.kou-*</code> 原子样式：
            </p>
          </header>
          <section id="vg-usage" className="scroll-mt-20">
            <CopyCodeBlock code={VUE_FULL_CODE} id="Vue 3 模板" />
          </section>
        </article>
      ) : null}

      {chapter === "ai-skill" ? (
        <article className="space-y-6">
          <header className="space-y-2 pb-5" style={{ borderBottom: "1px solid var(--rule)" }}>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                For AI Agents：防走样技能规范包
              </h1>
              <KouChip mono alertDot>强制护栏</KouChip>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              将仓库内的 <code>skills/kou-ui/SKILL.md</code> 复制到项目的 <code>.agents/skills/kou-ui/SKILL.md</code>、<code>CLAUDE.md</code> 或 DeepSeek Harness 技能目录中，即可让 AI 编码助手自动产出符合 <code>kou_UI</code> 审美的代码，从源头杜绝外包“塑料风”页面。
            </p>
          </header>
          <section id="ai-prompt" className="scroll-mt-20">
            <CopyCodeBlock code={AI_SKILL_PROMPT} id="SKILL.md 规范" />
          </section>
        </article>
      ) : null}
    </DocThreeColumnLayout>
  );
}
