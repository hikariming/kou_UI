import { getContrastRatio } from "@kou-ui/tokens";
import {
  KouButton,
  KouChip,
  KouDataTable,
  KouProgressRing,
  useKouTheme,
  type KouTableColumn
} from "@kou-ui/react";
import {
  DocPageLayout,
  type DocTocAnchor
} from "../components/DocLayout.js";
import { Principles } from "../components/Principles.js";

export type DesignChapter =
  | "values"
  | "colors"
  | "typography"
  | "geometry"
  | "anti-patterns";

interface TokenRow {
  token: string;
  value: string;
  role: string;
}

const TOKEN_ROLES: Readonly<Record<string, string>> = {
  "--sh-bg": "侧边栏背景（可自选）",
  "--sh-fg": "侧边栏文字，自动选深色或浅色",
  "--sh-muted": "侧边栏未选中的导航文字",
  "--sh-subtle": "侧边栏分组标题和计数",
  "--sh-surface": "侧边栏搜索框背景",
  "--sh-hover": "侧边栏导航悬停背景",
  "--sh-active": "侧边栏选中项背景",
  "--sh-line": "侧边栏分割线",
  "--sh-indicator": "侧边栏选中标记",
  "--vp-bg": "内容区背景（可自选）",
  "--vp-margin": "内容区外边距，贴边时为 0",
  "--vp-sheet-radius": "内容区圆角",
  "--vp-shadow": "内容区边缘阴影",
  "--vp-raised": "弹窗和浮层背景",
  "--shadow-card": "卡片阴影",
  "--shadow-pop": "浮层阴影",
  "--shadow-modal": "弹窗阴影",
  "--accent-hover": "主按钮悬停",
  "--accent-press": "主按钮按下",
  "--vp-well": "次级区块背景",
  "--vp-hover": "表格行和次要按钮悬停背景",
  "--ink-1": "主要文字",
  "--ink-2": "次要文字",
  "--ink-3": "辅助文字",
  "--rule": "普通分割线",
  "--rule-strong": "较重的分割线和描边",
  "--accent": "主题色，用于主按钮和图表（可自选）",
  "--accent-fg": "主按钮文字，自动选深色或白色",
  "--accent-ink": "主题色文字和图标",
  "--accent-soft": "主题色浅底",
  "--s1": "图表第 1 种颜色",
  "--s2": "图表第 2 种颜色",
  "--s3": "图表第 3 种颜色",
  "--s4": "图表第 4 种颜色",
  "--s5": "图表第 5 种颜色",
  "--mark-alert": "异常标记",
  "--code-bg": "代码块背景",
  "--code-fg": "代码块文字",
  "--code-hl": "代码高亮行背景",
  "--h1": "热力图第 1 级，最浅",
  "--h2": "热力图第 2 级",
  "--h3": "热力图第 3 级",
  "--h4": "热力图第 4 级",
  "--h5": "热力图第 5 级，等于主题色",
  "--panel-radius": "区块圆角",
  "--ctrl-radius": "按钮、输入框和导航圆角",
  "--chip-radius": "标签和按键圆角",
  "--heat-radius": "热力图格子圆角"
};

const SOURCES = [
  {
    name: "京都",
    text: "克制与柔和。少用颜色，多留空白，边界用细线轻轻带过，让人能长时间看下去。"
  },
  {
    name: "西泠印社",
    text: "方寸之间的章法。印面讲究疏密，一幅字画最后才落一方印。界面也一样：先排好内容，再决定主题色落在哪里。整页像一幅装裱好的字，深色底框托住一张纸。"
  },
  {
    name: "工业现场",
    text: "准确与可靠。读数要对齐，异常要醒目，同样的东西每次都在同样的位置。"
  }
] as const;

const RULES = [
  "每个页面最多一个主按钮，其余按钮用描边或纯文字。",
  "状态用描边标签表示，只有异常才加红点。",
  "汇报页面先突出一个最重要的指标；日常看板可以并排，一行最多四个。",
  "图表默认只用主题色的深浅。几组数据互不相关时才用不同颜色，最多五种。",
  "深色底框四面留边，内容都放在一张圆角的纸上，只有纸会滚动。",
  "内容用细线和留白分区。只有看板卡片这类独立的东西才加边框，不在卡片里再套卡片。",
  "数字、编号、日期和时间用等宽字体。字号不小于 12px。",
  "只有浮层才用阴影，不用渐变、光晕和玻璃效果。",
  "动效只用来解释变化，大约 0.2 秒。"
] as const;

const CARD_SAMPLE = [
  ["今日产量", "12,480"],
  ["良品率", "99.2%"],
  ["停机次数", "2"]
] as const;

const FRAME_SIZES = [
  ["底框露出的边", "8px"],
  ["内容页圆角", "10px"],
  ["侧边栏宽度", "232px，收起后 60px"],
  ["侧边栏每行高度", "29px"],
  ["页头高度", "56px"],
  ["内容左右留白", "32px"],
  ["区块之间", "32px"]
] as const;

const TOKEN_COLUMNS: readonly KouTableColumn<TokenRow>[] = [
  {
    key: "token",
    header: "变量",
    mono: true,
    render: (row) => <span className="font-semibold">{row.token}</span>
  },
  {
    key: "value",
    header: "当前值",
    mono: true,
    render: (row) => {
      const isColor =
        row.value.startsWith("#") || row.value.startsWith("rgba(");
      return (
        <span className="inline-flex items-center gap-2">
          {isColor ? (
            <span
              className="w-3.5 h-3.5 inline-block shrink-0"
              style={{
                backgroundColor: row.value,
                borderRadius: "3px",
                border: "1px solid var(--rule-strong)"
              }}
            />
          ) : null}
          <span>{row.value}</span>
        </span>
      );
    }
  },
  {
    key: "role",
    header: "用途",
    render: (row) => <span style={{ color: "var(--ink-2)" }}>{row.role}</span>
  }
];

function contrastGrade(ratio: string): string {
  const value = Number(ratio);
  if (value >= 7) return "达到 WCAG AAA（7 以上）";
  if (value >= 4.5) return "达到 WCAG AA（4.5 以上）";
  return "未达到 WCAG AA";
}

export function DesignPhilosophyPage({ chapter }: { chapter: DesignChapter }) {
  const { tokens } = useKouTheme();

  const sidebarCr = getContrastRatio(tokens["--sh-bg"], tokens["--sh-fg"]).toFixed(1);
  const canvasCr = getContrastRatio(tokens["--vp-bg"], tokens["--ink-1"]).toFixed(1);
  const ctaCr = getContrastRatio(tokens["--accent"], tokens["--accent-fg"]).toFixed(1);

  const tokenRows: TokenRow[] = Object.entries(tokens).map(([k, v]) => ({
    token: k,
    value: String(v),
    role: TOKEN_ROLES[k] ?? ""
  }));

  const tocMap: Record<DesignChapter, readonly DocTocAnchor[]> = {
    values: [
      { id: "val-source", label: "从哪里来" },
      { id: "val-principles", label: "三条原则" },
      { id: "val-rules", label: "具体规则" }
    ],
    colors: [
      { id: "col-formula", label: "计算方式" },
      { id: "col-contrast", label: "对比度" },
      { id: "col-table", label: "全部变量" }
    ],
    typography: [
      { id: "typ-scale", label: "字号" },
      { id: "typ-tabular", label: "等宽数字" }
    ],
    geometry: [
      { id: "geo-shell", label: "页面布局" },
      { id: "geo-radius", label: "圆角" }
    ],
    "anti-patterns": [
      { id: "ap-buttons", label: "按钮与标签" },
      { id: "ap-cards", label: "分区" },
      { id: "ap-kpi", label: "指标" }
    ]
  };

  return (
    <DocPageLayout tocAnchors={tocMap[chapter]}>
      {chapter === "values" ? (
        <article className="space-y-14">
          <header className="space-y-4">
            <h1 className="text-2xl font-semibold tracking-tight">设计理念</h1>
            <p className="text-base leading-relaxed" style={{ color: "var(--ink-2)" }}>
              kou_UI 服务于工业和严肃的企业场景。用它的人整天盯着屏幕，看错一个数字就可能出事，所以界面要安静、清楚、可靠。
            </p>
          </header>

          <section id="val-source" className="space-y-6 scroll-mt-20">
            <h2 className="text-base font-semibold">从哪里来</h2>
            <dl className="space-y-5 text-sm leading-relaxed">
              {SOURCES.map((item) => (
                <div key={item.name} className="grid grid-cols-1 sm:grid-cols-12 gap-x-4 gap-y-1">
                  <dt className="sm:col-span-3 font-semibold">{item.name}</dt>
                  <dd className="sm:col-span-9" style={{ color: "var(--ink-2)" }}>
                    {item.text}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="val-principles" className="space-y-4 scroll-mt-20">
            <h2 className="text-base font-semibold">三条原则</h2>
            <Principles />
          </section>

          <section id="val-rules" className="space-y-4 scroll-mt-20">
            <h2 className="text-base font-semibold">具体规则</h2>
            <ul className="text-sm" style={{ borderTop: "1px solid var(--rule)" }}>
              {RULES.map((rule) => (
                <li
                  key={rule}
                  className="py-3 leading-relaxed"
                  style={{ borderBottom: "1px solid var(--rule)" }}
                >
                  {rule}
                </li>
              ))}
            </ul>
          </section>
        </article>
      ) : null}

      {chapter === "colors" ? (
        <article className="space-y-8">
          <header className="space-y-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              颜色
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              选好侧边栏、内容区和主题色三个颜色，其余变量由 <code>@kou-ui/tokens</code> 自动算出。可以在<a href="#theme-lab" className="underline underline-offset-4">自定义主题</a>里试。
            </p>
          </header>

          <section id="col-formula" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">计算方式</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              按 WCAG 2.1 的公式计算亮度，判断背景是深是浅，再为主按钮选择对比度更高的文字颜色：
            </p>
            <pre className="kou-code p-4 font-mono text-xs overflow-x-auto leading-6">
{`L(R, G, B) = 0.2126 * lin(R) + 0.7152 * lin(G) + 0.0722 * lin(B)
CR(c1, c2) = (max(L1, L2) + 0.05) / (min(L1, L2) + 0.05)
accentFg   = CR(accent, "#1a1c21") > CR(accent, "#ffffff") ? "#1a1c21" : "#ffffff"`}
            </pre>
          </section>

          <section id="col-contrast" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">
              当前主题的对比度
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="kou-well p-4 space-y-1">
                <div style={{ color: "var(--ink-2)" }}>侧边栏文字</div>
                <div className="text-2xl font-mono font-semibold kou-tabular">{sidebarCr} : 1</div>
                <div className="font-mono" style={{ color: "var(--ink-3)" }}>{contrastGrade(sidebarCr)}</div>
              </div>
              <div className="kou-well p-4 space-y-1">
                <div style={{ color: "var(--ink-2)" }}>正文</div>
                <div className="text-2xl font-mono font-semibold kou-tabular">{canvasCr} : 1</div>
                <div className="font-mono" style={{ color: "var(--ink-3)" }}>{contrastGrade(canvasCr)}</div>
              </div>
              <div className="kou-well p-4 space-y-1">
                <div style={{ color: "var(--ink-2)" }}>主按钮文字</div>
                <div className="text-2xl font-mono font-semibold kou-tabular">{ctaCr} : 1</div>
                <div className="font-mono" style={{ color: "var(--ink-3)" }}>{contrastGrade(ctaCr)}</div>
              </div>
            </div>
          </section>

          <section id="col-table" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">
              全部变量
            </h2>
            <KouDataTable
              columns={TOKEN_COLUMNS}
              rows={tokenRows}
              getRowKey={(r) => r.token}
            />
          </section>
        </article>
      ) : null}

      {chapter === "typography" ? (
        <article className="space-y-8">
          <header className="space-y-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              字体
            </h1>
          </header>

          <section id="typ-scale" className="space-y-4 scroll-mt-20">
            <h2 className="text-base font-semibold">字号</h2>
            <div className="space-y-3">
              {[
                { size: "56px", role: "核心指标", sample: "87.4%", mono: true },
                { size: "24px", role: "页面标题", sample: "设备运行总览", mono: false },
                { size: "14px", role: "长段正文", sample: "三号线产量低于计划，请检查进料速度。", mono: false },
                { size: "13px", role: "区块标题和表格", sample: "待处理告警", mono: false },
                { size: "12px", role: "侧边栏、标签和坐标轴，最小字号", sample: "A-07 · 12,480 件 · 99.2%", mono: true }
              ].map((row) => (
                <div
                  key={row.size}
                  className="py-4 flex flex-wrap items-baseline justify-between gap-4"
                  style={{ borderBottom: "1px solid var(--rule)" }}
                >
                  <div className="space-y-1">
                    <div className="font-mono text-xs" style={{ color: "var(--ink-3)" }}>
                      {row.size} — {row.role}
                    </div>
                    <div
                      className={row.mono ? "font-mono font-semibold kou-tabular" : "font-semibold"}
                      style={{
                        fontSize: row.size === "56px" ? "44px" : row.size,
                        lineHeight: 1.2
                      }}
                    >
                      {row.sample}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="typ-tabular" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">等宽数字</h2>
            <p className="text-sm" style={{ color: "var(--ink-2)" }}>
              数字宽度不同时，上下两行很难比较。给数字、编号和日期加上 <code>kou-tabular</code>，就会换成等宽字体并逐位对齐：
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="kou-well p-4 space-y-1 font-mono kou-tabular">
                <div className="font-semibold pb-1">使用 kou-tabular</div>
                <div>Row A: 111,111.11 ms</div>
                <div>Row B: 888,888.88 ms</div>
              </div>
              <div className="kou-well p-4 space-y-1" style={{ fontVariantNumeric: "proportional-nums" }}>
                <div className="font-semibold pb-1" style={{ color: "var(--mark-alert)" }}>
                  没有使用
                </div>
                <div>Row A: 111,111.11 ms</div>
                <div>Row B: 888,888.88 ms</div>
              </div>
            </div>
          </section>
        </article>
      ) : null}

      {chapter === "geometry" ? (
        <article className="space-y-8">
          <header className="space-y-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              布局与圆角
            </h1>
          </header>

          <section id="geo-shell" className="space-y-3 scroll-mt-20">
            <h2 className="text-base font-semibold">页面布局</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              <code>KouAppShell</code> 像装裱一幅字：深色底框四面留边，中间托住一张圆角的白纸。纸上的内容用 <code>KouCard</code> 分区，默认只有一条细线，不加边框和阴影。
            </p>
            <dl className="text-[13px]" style={{ borderTop: "1px solid var(--rule)" }}>
              {FRAME_SIZES.map(([label, size]) => (
                <div key={label} className="py-2.5 flex justify-between gap-4" style={{ borderBottom: "1px solid var(--rule)" }}>
                  <dt style={{ color: "var(--ink-2)" }}>{label}</dt>
                  <dd className="kou-tabular text-right">{size}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="geo-radius" className="space-y-4 scroll-mt-20">
            <h2 className="text-base font-semibold">圆角</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {[
                { name: "sharp · 直角", r: "0px", desc: "适合信息密集的监控和终端界面。" },
                { name: "crisp · 6px（默认）", r: "6px", desc: "适合大多数后台。" },
                { name: "soft · 12px", r: "12px", desc: "适合门户、知识库等日常办公场景。" }
              ].map((item) => (
                <div
                  key={item.name}
                  className="p-5 space-y-2"
                  style={{
                    backgroundColor: "var(--vp-well)",
                    border: "1px solid var(--rule-strong)",
                    borderRadius: item.r
                  }}
                >
                  <div className="font-mono font-semibold">{item.name}</div>
                  <p style={{ color: "var(--ink-2)" }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </article>
      ) : null}

      {chapter === "anti-patterns" ? (
        <article className="space-y-8">
          <header className="space-y-3">
            <h1 className="text-2xl font-semibold tracking-tight">
              正反例
            </h1>
          </header>

          <section id="ap-buttons" className="grid grid-cols-1 md:grid-cols-2 gap-5 scroll-mt-20">
            <div className="kou-well p-5 space-y-3">
              <div className="text-xs font-semibold">推荐：只有一个主按钮，标签用描边</div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <KouButton variant="secondary" size="sm">导出 CSV</KouButton>
                <KouButton variant="secondary" size="sm">筛选条件</KouButton>
                <KouButton variant="primary" size="sm">提交审批</KouButton>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <KouChip mono alertDot>异常</KouChip>
                <KouChip mono>已归档</KouChip>
                <KouProgressRing value={24} size={15} />
              </div>
            </div>

            <div
              className="p-5 space-y-3"
              style={{
                border: "1px dashed var(--mark-alert)",
                borderRadius: "var(--panel-radius)"
              }}
            >
              <div className="text-xs font-semibold" style={{ color: "var(--mark-alert)" }}>
                避免：多个彩色按钮和彩色标签
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="px-2.5 py-1 rounded bg-blue-600 text-white">导出 CSV</span>
                <span className="px-2.5 py-1 rounded bg-indigo-600 text-white">筛选条件</span>
                <span className="px-2.5 py-1 rounded bg-emerald-600 text-white">提交审批</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700">高危</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">警告</span>
                <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700">正常</span>
                <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">AI标签</span>
              </div>
            </div>
          </section>

          <section id="ap-cards" className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[13px] scroll-mt-20">
            <div className="p-5">
              <div className="pb-4 text-xs font-semibold">推荐：细线分区</div>
              {CARD_SAMPLE.map(([label, value]) => (
                <div key={label} className="py-3 flex justify-between" style={{ borderTop: "1px solid var(--rule-strong)" }}>
                  <span style={{ color: "var(--ink-2)" }}>{label}</span>
                  <span className="font-semibold kou-tabular">{value}</span>
                </div>
              ))}
            </div>
            <div className="p-5" style={{ border: "1px dashed var(--mark-alert)", borderRadius: "var(--panel-radius)" }}>
              <div className="pb-4 text-xs font-semibold" style={{ color: "var(--mark-alert)" }}>
                避免：卡片套卡片
              </div>
              <div className="p-3 space-y-2 rounded-lg shadow-md" style={{ border: "1px solid var(--rule-strong)", backgroundColor: "var(--vp-well)" }}>
                {CARD_SAMPLE.map(([label, value]) => (
                  <div key={label} className="p-2.5 flex justify-between rounded-lg shadow" style={{ border: "1px solid var(--rule-strong)", backgroundColor: "var(--vp-bg)" }}>
                    <span style={{ color: "var(--ink-2)" }}>{label}</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="ap-kpi" className="kou-well p-5 space-y-2 text-xs scroll-mt-20">
            <div className="font-semibold text-sm">汇报时先说一个指标</div>
            <p className="leading-relaxed" style={{ color: "var(--ink-2)" }}>
              日常看板可以并排放四张指标卡。汇报时用 <code>&lt;KouFocalMetric /&gt;</code> 突出最重要的一个，其余列在右侧。
            </p>
          </section>
        </article>
      ) : null}
    </DocPageLayout>
  );
}
