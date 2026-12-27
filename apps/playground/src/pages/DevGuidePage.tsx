import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { KouButton } from "@kou-ui/react";
import skillText from "../../../../skills/kou-ui/SKILL.md?raw";
import {
  DocPageLayout,
  type DocTocAnchor
} from "../components/DocLayout.js";

export type GuideChapter = "quickstart" | "react-guide" | "vue-guide" | "ai-skill";

const INSTALL_CODE = `git clone https://github.com/hikariming/kou_UI.git
cd kou_UI
pnpm install
pnpm build
pnpm dev`;

const REACT_FULL_CODE = `import "@kou-ui/react/styles.css";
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
    // 用户选择的主题会保存在 localStorage
    <KouThemeProvider defaultTheme="kou-light">
      <KouAppShell
        sidebar={{
          brandName: "我的后台",
          items: [
            { id: "posture", label: "总览", icon: <GaugeIcon /> },
            { id: "queue", label: "告警", icon: <ListIcon />, badge: 3 }
          ],
          activeId: "posture",
          onSelect: (id) => console.log("navigate:", id)
        }}
      >
        <KouViewportHeader
          title="总览"
          secondaryActions={[{ label: "导出", onClick: exportReport }]}
          primaryAction={{ label: "新建工单", onClick: createOrder }}
        />

        <div className="p-8 space-y-8">
          <KouFocalMetric
            caption="设备综合效率"
            value="87.4%"
            verdict="达到目标"
            verdictTone="neutral"
            summary="比上月提高 1.2 个百分点。"
            specs={[
              { label: "今日产量", value: "12,480 件" },
              { label: "良品率", value: "99.2%" }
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

function switchTheme(id: "kou-light" | "kou-dark") {
  if (!shellRef.value) return;
  applyThemeVariables(shellRef.value, getOfficialTheme(id).seeds);
}

onMounted(() => switchTheme("kou-light"));
</script>

<template>
  <div ref="shellRef" class="kou-root kou-shell h-dvh flex">
    <aside class="w-[232px] p-3">
      <button class="kou-nav-item is-active w-full px-2.5 py-1.5 text-left text-xs">
        总览
      </button>
    </aside>
    <main class="flex-1 kou-viewport overflow-y-auto p-8">
      <div class="flex items-center justify-between pb-4" style="border-bottom: 1px solid var(--rule)">
        <h1 class="text-sm font-semibold">总览</h1>
        <!-- 每页只放一个主按钮 -->
        <button class="kou-btn-primary px-3.5 py-1.5 text-xs" @click="switchTheme('kou-dark')">
          切换到暗色
        </button>
      </div>
    </main>
  </div>
</template>`;

function CopyCodeBlock({ code }: { code: string }) {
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
          {copied ? "已复制" : "复制"}
        </KouButton>
      </div>
      <pre className="kou-code p-4 font-mono text-xs whitespace-pre-wrap break-words overflow-x-auto leading-6 m-0">
        {code}
      </pre>
    </div>
  );
}

export function DevGuidePage({ chapter }: { chapter: GuideChapter }) {
  const tocMap: Record<GuideChapter, readonly DocTocAnchor[]> = {
    quickstart: [
      { id: "qs-arch", label: "两个包" },
      { id: "qs-install", label: "从源码运行" }
    ],
    "react-guide": [{ id: "rg-usage", label: "完整示例" }],
    "vue-guide": [{ id: "vg-usage", label: "完整示例" }],
    "ai-skill": [{ id: "ai-prompt", label: "规则内容" }]
  };

  return (
    <DocPageLayout tocAnchors={tocMap[chapter]}>
      {chapter === "quickstart" ? (
        <article className="space-y-7">
          <header className="space-y-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              快速开始
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              kou_UI 分两个包：主题包任何框架都能用，组件包用于 React。npm 包还没发布，目前请克隆仓库使用源码。
            </p>
          </header>

          <section id="qs-arch" className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm scroll-mt-20">
            <div className="kou-well p-5 space-y-2">
              <div className="font-mono font-semibold">@kou-ui/tokens</div>
              <p className="leading-relaxed" style={{ color: "var(--ink-2)" }}>
                主题变量和亮色、暗色两种模式，没有其他依赖。
              </p>
            </div>
            <div className="kou-well p-5 space-y-2">
              <div className="font-mono font-semibold">@kou-ui/react</div>
              <p className="leading-relaxed" style={{ color: "var(--ink-2)" }}>
                布局、表单、表格和图表等 React 组件，支持 React 18 和 19。
              </p>
            </div>
          </section>

          <section id="qs-install" className="space-y-2 scroll-mt-20">
            <h2 className="text-base font-semibold">从源码运行</h2>
            <CopyCodeBlock code={INSTALL_CODE} />
          </section>
        </article>
      ) : null}

      {chapter === "react-guide" ? (
        <article className="space-y-6">
          <header className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              React
            </h1>
            <p className="text-sm" style={{ color: "var(--ink-2)" }}>
              没用 Tailwind 的项目直接引入 @kou-ui/react/styles.css。用 Tailwind 4 的项目改为引入 @kou-ui/tokens/styles.css，并在自己的 CSS 里用 @source 指向 @kou-ui/react 的 dist 目录。
            </p>
          </header>
          <section id="rg-usage" className="scroll-mt-20">
            <CopyCodeBlock code={REACT_FULL_CODE} />
          </section>
        </article>
      ) : null}

      {chapter === "vue-guide" ? (
        <article className="space-y-6">
          <header className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              Vue 与 HTML
            </h1>
            <p className="text-sm" style={{ color: "var(--ink-2)" }}>
              引入 <code>@kou-ui/tokens/styles.css</code>，再调用 <code>applyThemeVariables()</code>，就能使用同一套主题和 <code>.kou-*</code> 样式。示例里的布局 class 来自 Tailwind。
            </p>
          </header>
          <section id="vg-usage" className="scroll-mt-20">
            <CopyCodeBlock code={VUE_FULL_CODE} />
          </section>
        </article>
      ) : null}

      {chapter === "ai-skill" ? (
        <article className="space-y-6">
          <header className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">给 AI 的规则</h1>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              Claude Code 用户把它存成 <code>.claude/skills/kou-ui/SKILL.md</code>。其他工具把正文放进自己的规则文件，比如 <code>.cursorrules</code>。
            </p>
          </header>
          <section id="ai-prompt" className="scroll-mt-20">
            <CopyCodeBlock code={skillText} />
          </section>
        </article>
      ) : null}
    </DocPageLayout>
  );
}
