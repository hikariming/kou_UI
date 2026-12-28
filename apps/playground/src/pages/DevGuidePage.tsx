import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { KouButton, KouDataTable } from "@kou-ui/react";
import { PACKAGE_VERSION } from "../framework.js";
import { LANGUAGES } from "../i18n/languages.js";
import skillText from "../../../../skills/kou-ui/SKILL.md?raw";
import {
  DocPageLayout,
  type DocTocAnchor
} from "../components/DocLayout.js";

export type GuideChapter = "quickstart" | "react-guide" | "vue-guide" | "ai-skill";

const INSTALL_CODE = `npm install @kou-ui/react   # React 18、19
npm install @kou-ui/vue     # Vue 3.5 及以上`;

const SOURCE_CODE = `git clone https://github.com/hikariming/kou_UI.git
cd kou_UI
pnpm install
pnpm build
pnpm dev`;

const REACT_LOCALE_CODE = `import { KouThemeProvider } from "@kou-ui/react";
import { ja } from "@kou-ui/react/locales";

<KouThemeProvider locale={ja}>
  <App />
</KouThemeProvider>`;

const VUE_LOCALE_CODE = `<script setup lang="ts">
import { KouThemeProvider } from "@kou-ui/vue";
import { ja } from "@kou-ui/vue/locales";
</script>

<template>
  <KouThemeProvider :locale="ja">
    <App />
  </KouThemeProvider>
</template>`;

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
            { id: "posture", label: "总览" },
            { id: "queue", label: "告警", badge: 3 }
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

const VUE_FULL_CODE = `<script setup lang="ts">
import { ref } from "vue";
import "@kou-ui/vue/styles.css";
import { KouAppShell, KouDataTable, KouInput, KouThemeProvider, KouViewportHeader } from "@kou-ui/vue";

const page = ref("orders");
const keyword = ref("");
const items = [{ id: "orders", label: "订单" }];
const columns = [
  { key: "code", header: "单号" },
  { key: "amount", header: "金额", align: "right" as const }
];
const rows = [{ code: "SO-1001", amount: "12,480" }];
</script>

<template>
  <KouThemeProvider>
    <KouAppShell :sidebar="{ brandName: '我的后台', items, activeId: page }" @select="page = $event">
      <KouViewportHeader title="订单" :primary-action="{ label: '新建订单', onClick: () => {} }" />
      <div style="display: grid; gap: 16px; padding: 32px">
        <KouInput v-model="keyword" placeholder="搜索单号" />
        <KouDataTable :columns="columns" :rows="rows" :get-row-key="(row) => row.code">
          <template #cell-code="{ row }"><b>{{ row.code }}</b></template>
        </KouDataTable>
      </div>
    </KouAppShell>
  </KouThemeProvider>
</template>`;

const VUE_DIFFERENCES = [
  { react: "value + onChange", vue: "v-model" },
  { react: "open + onClose", vue: "v-model:open" },
  { react: "onSelect 等回调", vue: "@select 等事件" },
  { react: "footer、extra 等传入的内容", vue: "同名插槽，如 #footer" },
  { react: "icon={<Send />}", vue: ':icon="Send"' },
  { react: "表格列的 render", vue: "#cell-列名 插槽，或 render" }
] as const;

const HTML_CODE = `import "@kou-ui/tokens/styles.css";
import { applyThemeVariables, getOfficialTheme } from "@kou-ui/tokens";

applyThemeVariables(document.documentElement, getOfficialTheme("kou-light").seeds);`;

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
      { id: "qs-install", label: "安装" },
      { id: "qs-arch", label: "三个包" },
      { id: "qs-language", label: "多语言" },
      { id: "qs-source", label: "从源码运行" }
    ],
    "react-guide": [{ id: "rg-usage", label: "完整示例" }],
    "vue-guide": [
      { id: "vg-usage", label: "完整示例" },
      { id: "vg-diff", label: "和 React 的区别" },
      { id: "vg-html", label: "不用框架" }
    ],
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
              选你用的框架安装就行，主题包会一起装好。现在是 {PACKAGE_VERSION}，接口还可能调整。
            </p>
          </header>

          <section id="qs-install" className="scroll-mt-20">
            <CopyCodeBlock code={INSTALL_CODE} />
          </section>

          <section id="qs-arch" className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm scroll-mt-20">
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
            <div className="kou-well p-5 space-y-2">
              <div className="font-mono font-semibold">@kou-ui/vue</div>
              <p className="leading-relaxed" style={{ color: "var(--ink-2)" }}>
                同一套组件的 Vue 版，支持 v-model 和插槽，需要 Vue 3.5 以上。
              </p>
            </div>
          </section>

          <section id="qs-language" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">多语言</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              组件自带的文字支持 {LANGUAGES.length} 种语言，比如翻页、日历和空状态。默认是简体中文，传入 <code>locale</code> 就能换。你自己写的文字不受影响。
            </p>
            <CopyCodeBlock code={REACT_LOCALE_CODE} />
            <CopyCodeBlock code={VUE_LOCALE_CODE} />
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              想改其中几个词，可以这样写：<code>{"{ ...ja, messages: { ...ja.messages, noData: \"…\" } }"}</code>。
            </p>
            <KouDataTable
              rows={LANGUAGES}
              getRowKey={(row) => row.code}
              columns={[
                { key: "name", header: "语言", render: (row) => <span lang={row.code}>{row.name}</span> },
                { key: "code", header: "导入名", mono: true, render: (row) => row.code.replace("-", "") }
              ]}
            />
          </section>

          <section id="qs-source" className="space-y-2 scroll-mt-20">
            <h2 className="text-base font-semibold">从源码运行</h2>
            <CopyCodeBlock code={SOURCE_CODE} />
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
              Vue
            </h1>
            <p className="text-sm" style={{ color: "var(--ink-2)" }}>
              没用 Tailwind 的项目直接引入 @kou-ui/vue/styles.css。用 Tailwind 4 的项目改为引入 @kou-ui/tokens/styles.css，并在自己的 CSS 里用 @source 指向 @kou-ui/vue 的 dist 目录。每个组件的文档页右上角都能切换到 Vue。
            </p>
          </header>
          <section id="vg-usage" className="scroll-mt-20">
            <CopyCodeBlock code={VUE_FULL_CODE} />
          </section>
          <section id="vg-diff" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">和 React 的区别</h2>
            <KouDataTable
              rows={VUE_DIFFERENCES}
              getRowKey={(row) => row.react}
              columns={[
                { key: "react", header: "React", render: (row) => row.react },
                { key: "vue", header: "Vue", mono: true, render: (row) => row.vue }
              ]}
            />
          </section>
          <section id="vg-html" className="space-y-2 scroll-mt-20">
            <h2 className="text-base font-semibold">不用框架</h2>
            <p className="text-sm" style={{ color: "var(--ink-2)" }}>
              只装 @kou-ui/tokens，就能使用同一套主题变量和 .kou-* 样式。
            </p>
            <CopyCodeBlock code={HTML_CODE} />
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
