import { useState } from "react";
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
  DocThreeColumnLayout,
  type DocSidebarGroup,
  type DocTocAnchor
} from "../components/DocLayout.js";

type DesignChapter =
  | "values"
  | "colors"
  | "typography"
  | "geometry"
  | "anti-patterns";

const DESIGN_GROUPS: readonly DocSidebarGroup[] = [
  {
    groupTitle: "设计哲学",
    items: [
      { id: "values", label: "设计价值观", enLabel: "扣·皇·工" },
      { id: "anti-patterns", label: "戒律与正反例", enLabel: "Do & Don't" }
    ]
  },
  {
    groupTitle: "全局样式体系",
    items: [
      { id: "colors", label: "色彩与三原色算法", badge: "35 Tokens" },
      { id: "typography", label: "字体与重工数值校准", enLabel: "Tabular" },
      { id: "geometry", label: "壳层空间与圆角尺度", enLabel: "Shell" }
    ]
  }
];

interface TokenRow {
  token: string;
  value: string;
  role: string;
}

const TOKEN_ROLES: Readonly<Record<string, string>> = {
  "--sh-bg": "外层黑漆托盘 / 侧边栏主底色（种子 1）",
  "--sh-fg": "侧边栏主文字色（按 WCAG 相对亮度自动反白/深墨）",
  "--sh-muted": "侧边栏常规未激活导航文字色",
  "--sh-subtle": "侧边栏分组标题与次级计数色",
  "--sh-surface": "侧边栏凹槽检索框（⌘K）底色",
  "--sh-hover": "侧边栏导航悬停态底色",
  "--sh-active": "侧边栏当前激活项底色",
  "--sh-line": "侧边栏 1px 分割细线色",
  "--sh-indicator": "侧边栏左侧 2px 激活竖标色",
  "--vp-bg": "内嵌主视口奉书纸面底色（种子 2）",
  "--vp-margin": "内嵌悬浮视口外边距（齐平模式为 0）",
  "--vp-sheet-radius": "内嵌悬浮视口大圆角",
  "--vp-shadow": "视口边缘立体阴影 / 暗黑模式顶边 1px 镜面微光",
  "--vp-well": "次级内凹区块底色（替代框套框卡片边框）",
  "--vp-hover": "台账行与次级按钮悬停态底色",
  "--ink-1": "视口一级主墨色（标题、核心读数、聚焦边框）",
  "--ink-2": "视口二级正文墨色（说明文案、次要列）",
  "--ink-3": "视口三级辅助墨色（坐标轴刻度、编号前缀）",
  "--rule": "全局常规 1px 水平分割细线",
  "--rule-strong": "重点表头、次级按钮与墨线印签描边",
  "--accent": "全屏唯一主操作印记色 & 趋势图主墨色（种子 3）",
  "--accent-fg": "唯一主按钮文字色（自动对比 #111317 与 #ffffff 取高对比度者）",
  "--mark-alert": "阻断级朱砂告警色（仅用于 5px 印点与高危阈值环）",
  "--code-bg": "源码取证与代码块暗底色",
  "--code-fg": "代码块主文字色",
  "--code-hl": "源码问题行高亮底色",
  "--h1": "单色热力图 1 阶（最浅墨韵，8%~10% 主色混入画布）",
  "--h2": "单色热力图 2 阶（26% 主色混入画布）",
  "--h3": "单色热力图 3 阶（48% 主色混入画布）",
  "--h4": "单色热力图 4 阶（72% 主色混入画布）",
  "--h5": "单色热力图 5 阶（100% 唯一主印记色）",
  "--panel-radius": "内凹面板圆角",
  "--ctrl-radius": "按钮、输入框与导航项圆角（默认 6px 精密尺度）",
  "--chip-radius": "细墨线印签与键帽圆角",
  "--heat-radius": "热力矩阵单元格微圆角"
};

const TOKEN_COLUMNS: readonly KouTableColumn<TokenRow>[] = [
  {
    key: "token",
    header: "CSS 语义变量",
    mono: true,
    render: (row) => <span className="font-semibold">{row.token}</span>
  },
  {
    key: "value",
    header: "当前主题实时计算值",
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
    header: "语义职责与推导逻辑",
    render: (row) => <span style={{ color: "var(--ink-2)" }}>{row.role}</span>
  }
];

export function DesignPhilosophyPage() {
  const [chapter, setChapter] = useState<DesignChapter>("values");
  const { seeds, tokens } = useKouTheme();

  const sidebarCr = getContrastRatio(tokens["--sh-bg"], tokens["--sh-fg"]).toFixed(1);
  const canvasCr = getContrastRatio(tokens["--vp-bg"], tokens["--ink-1"]).toFixed(1);
  const ctaCr = getContrastRatio(tokens["--accent"], tokens["--accent-fg"]).toFixed(1);

  const tokenRows: TokenRow[] = Object.entries(tokens).map(([k, v]) => ({
    token: k,
    value: String(v),
    role: TOKEN_ROLES[k] ?? "几何与表面派生参数"
  }));

  const tocMap: Record<DesignChapter, readonly DocTocAnchor[]> = {
    values: [
      { id: "val-origin", label: "命名溯源：扣·皇·工" },
      { id: "val-six-rules", label: "六条核心戒律" }
    ],
    colors: [
      { id: "col-formula", label: "三原色 WCAG 算法" },
      { id: "col-contrast", label: "当前主题实测对比度" },
      { id: "col-table", label: "35 项语义变量实时总表" }
    ],
    typography: [
      { id: "typ-scale", label: "五阶字号与 12px 底线" },
      { id: "typ-tabular", label: "Tabular 等宽数字校准" }
    ],
    geometry: [
      { id: "geo-shell", label: "黑漆托盘与悬浮纸面" },
      { id: "geo-radius", label: "三档工业圆角曲率" }
    ],
    "anti-patterns": [
      { id: "ap-buttons", label: "按钮与胶囊正反例" },
      { id: "ap-kpi", label: "首屏指标层级正反例" }
    ]
  };

  return (
    <DocThreeColumnLayout
      groups={DESIGN_GROUPS}
      activeItemId={chapter}
      onSelectItem={(id) => setChapter(id as DesignChapter)}
      tocAnchors={tocMap[chapter]}
    >
      {chapter === "values" ? (
        <article className="space-y-8">
          <header className="space-y-3 pb-6" style={{ borderBottom: "1px solid var(--rule)" }}>
            <div className="text-xs font-mono" style={{ color: "var(--ink-3)" }}>
              设计哲学 / CORE VALUES
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              设计价值观：扣 · 皇 · 工
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              在 AI 辅助编码普及后，业务团队面临的新痛点不再是“写不出界面”，而是不同成员与外包用提示词生成出五花八门、充斥廉价装饰的“塑料味后台”。
              <strong>kou_UI</strong> 以东方皇室器物的克制与近代重工仪表的秩序，建立了一套<strong>难以被写丑</strong>的确定性前端规范。
            </p>
          </header>

          <section id="val-origin" className="space-y-4 scroll-mt-20">
            <h2 className="text-lg font-semibold">一、三重意象溯源</h2>
            <div className="space-y-3 text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              <div className="kou-well p-4 space-y-1">
                <div className="font-semibold" style={{ color: "var(--ink-1)" }}>
                  1. 扣（Kou · 榫卯锁扣与结构确定性）
                </div>
                <p>
                  源自精密木作榫卯与创始人之名「扣子」。组件之间不靠繁琐的冗余边框硬拼，而靠外层深漆托盘与内嵌白纸视口的自然咬合、以及 3 颗种子色对全局 35 个变量的数学锁死，确保十个团队写出的系统宛如一人之手。
                </p>
              </div>
              <div className="kou-well p-4 space-y-1">
                <div className="font-semibold" style={{ color: "var(--ink-1)" }}>
                  2. 皇（Kō · 京都皇室漆器与朱印留白）
                </div>
                <p>
                  取意京都御所古漆器的沉静黑底（<code>#111317</code>）、奉书纸的素净白面（<code>#ffffff</code>）与落款处唯一的一枚朱砂红印（<code>#b83b2a</code>）。克制色彩泛滥，正是高级感与权威感的根本来源。
                </p>
              </div>
              <div className="kou-well p-4 space-y-1">
                <div className="font-semibold" style={{ color: "var(--ink-1)" }}>
                  3. 工（Kō · 重工仪表的诚实刻度）
                </div>
                <p>
                  企业软件不是海报，而是工程师与管理者的驾驶舱。一切数字必须垂直对齐（<code>tabular-nums</code>），一切图表必须零装饰噪音，一切异常必须直指源码行号与责任人。
                </p>
              </div>
            </div>
          </section>

          <section id="val-six-rules" className="space-y-4 scroll-mt-20">
            <h2 className="text-lg font-semibold">二、六条强制视觉戒律（Taste-Skill Baseline）</h2>
            <div style={{ borderTop: "1px solid var(--rule-strong)" }}>
              {[
                ["01. 全页唯一实心主印记按钮", "每个视图顶栏仅允许 1 个 variant='primary' 实心主色按钮；其余按钮必须退居 1px 细墨线描边或静默悬停态。"],
                ["02. 零彩色碎胶囊（No Badge Soup）", "严禁在表格或列表中混排浅红、浅绿、浅黄、浅蓝底色的药丸标签；状态统一采用 1px 墨线印签（KouChip）与单色微环（KouProgressRing）。"],
                ["03. 非对称主锚点取代四等分卡片", "废除首屏顶部 3~4 个等宽均分的 KPI 方框；采用左侧 56px 主态势读数 + 右侧仪器铭牌式键值对台账，3 秒内锁定主次。"],
                ["04. 单色五阶墨韵可视化", "折线图与热力矩阵严禁彩虹配色，统一由当前唯一主色（--accent）与画布底色按比例自动派生 --h1 至 --h5 五级墨色浓度。"],
                ["05. 零框套框与零废话小灰字", "严禁带边框卡片内部再套带边框小卡片；最小字号严格锁定 12px（含 SVG 坐标轴），删除一切无信息量的灰色解释副标题。"],
                ["06. 单文件 ≤ 400 行与零 any", "从框架源码到业务消费端同步受 SlopWard 门禁保护，杜绝上帝组件与类型逃逸。"]
              ].map(([title, desc]) => (
                <div
                  key={title}
                  className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs"
                  style={{ borderBottom: "1px solid var(--rule)" }}
                >
                  <span className="sm:col-span-4 font-semibold font-mono">{title}</span>
                  <span className="sm:col-span-8 leading-relaxed" style={{ color: "var(--ink-2)" }}>
                    {desc}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </article>
      ) : null}

      {chapter === "colors" ? (
        <article className="space-y-8">
          <header className="space-y-3 pb-6" style={{ borderBottom: "1px solid var(--rule)" }}>
            <div className="text-xs font-mono" style={{ color: "var(--ink-3)" }}>
              全局样式 / 3-SEED COLOR ENGINE
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              色彩体系与三原色 WCAG 推导算法
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              传统组件库要求开发者手动维护数十个深浅色阶变量，一旦自定义不当就会导致暗色模式下字迹模糊。
              <code>@kou-ui/tokens</code> 仅接收 <strong>3 个种子色</strong>，在毫秒级自动推导出全套无障碍语义变量。
            </p>
          </header>

          <section id="col-formula" className="space-y-3 scroll-mt-20">
            <h2 className="text-lg font-semibold">一、确定性相对亮度与对比度寻优算法</h2>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              引擎基于 WCAG 2.1 线性化相对亮度公式计算任意输入种子色的明暗极性（<code>L &lt; 0.34</code> 判定为深漆托盘，<code>L &lt; 0.36</code> 判定为暗夜视口），并对主按钮前景色自动在 <code>#111317</code> 与 <code>#ffffff</code> 之间选取对比度更高的一方：
            </p>
            <pre className="kou-code p-4 font-mono text-xs overflow-x-auto leading-6">
{`L(R, G, B) = 0.2126 * lin(R) + 0.7152 * lin(G) + 0.0722 * lin(B)
CR(c1, c2) = (max(L1, L2) + 0.05) / (min(L1, L2) + 0.05)
accentFg   = CR(accent, "#111317") > CR(accent, "#ffffff") ? "#111317" : "#ffffff"`}
            </pre>
          </section>

          <section id="col-contrast" className="space-y-3 scroll-mt-20">
            <h2 className="text-lg font-semibold">
              二、当前激活主题（{seeds.sidebar} × {seeds.canvas} × {seeds.accent}）实测对比度
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="kou-well p-4 space-y-1">
                <div style={{ color: "var(--ink-2)" }}>侧栏文字对比度 (--sh-bg vs --sh-fg)</div>
                <div className="text-2xl font-mono font-semibold kou-tabular">{sidebarCr} : 1</div>
                <div className="font-mono" style={{ color: "var(--ink-3)" }}>WCAG AAA 级通过 (≥ 7.0)</div>
              </div>
              <div className="kou-well p-4 space-y-1">
                <div style={{ color: "var(--ink-2)" }}>视口正文对比度 (--vp-bg vs --ink-1)</div>
                <div className="text-2xl font-mono font-semibold kou-tabular">{canvasCr} : 1</div>
                <div className="font-mono" style={{ color: "var(--ink-3)" }}>WCAG AAA 级通过 (≥ 7.0)</div>
              </div>
              <div className="kou-well p-4 space-y-1">
                <div style={{ color: "var(--ink-2)" }}>主印记按钮对比度 (--accent vs --accent-fg)</div>
                <div className="text-2xl font-mono font-semibold kou-tabular">{ctaCr} : 1</div>
                <div className="font-mono" style={{ color: "var(--ink-3)" }}>WCAG AA 级通过 (≥ 4.5)</div>
              </div>
            </div>
          </section>

          <section id="col-table" className="space-y-3 scroll-mt-20">
            <h2 className="text-lg font-semibold">
              三、35 项派生 Design Tokens 实时总表（切换顶栏主题可实时观测变化）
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
          <header className="space-y-3 pb-6" style={{ borderBottom: "1px solid var(--rule)" }}>
            <div className="text-xs font-mono" style={{ color: "var(--ink-3)" }}>
              全局样式 / TYPOGRAPHY &amp; CALIBRATION
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              字体排印与重工数值校准规范
            </h1>
          </header>

          <section id="typ-scale" className="space-y-4 scroll-mt-20">
            <h2 className="text-lg font-semibold">一、克制五阶字号（严守 12px 可读底线）</h2>
            <div className="space-y-3">
              {[
                { size: "56px", role: "Focal Anchor 主态势锚点", sample: "23 / 100", mono: true },
                { size: "24px", role: "Section Heading 章节主标题", sample: "以京漆之克制，扣重工之秩序", mono: false },
                { size: "16px", role: "Card / Group Title 模块标题", sample: "优先治理任务队列", mono: false },
                { size: "14px", role: "Body Reading 正文阅读基准", sample: "所有工程数据与责任归属均通过 SHA-256 实名令牌上链留痕。", mono: false },
                { size: "12px", role: "Minimum Floor 高密度台账与坐标轴底线（严禁 <12px）", sample: "SW-101 · 287,002 LOC · 99.98%", mono: true }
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
            <h2 className="text-lg font-semibold">二、强制等宽数字校准（.kou-tabular）</h2>
            <p className="text-xs sm:text-sm" style={{ color: "var(--ink-2)" }}>
              在财务与工程台账中，数字 <code>1</code> 与 <code>8</code> 若不等宽会导致上下行小数点与千分位错位。<code>kou_UI</code> 所有数值列默认开启 <code>font-variant-numeric: tabular-nums</code>：
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="kou-well p-4 space-y-1 font-mono kou-tabular">
                <div className="font-semibold pb-1">✓ kou-tabular 垂直严丝合缝</div>
                <div>Row A: 111,111.11 ms</div>
                <div>Row B: 888,888.88 ms</div>
              </div>
              <div className="kou-well p-4 space-y-1" style={{ fontVariantNumeric: "proportional-nums" }}>
                <div className="font-semibold pb-1" style={{ color: "var(--mark-alert)" }}>
                  ✕ 未校准比例字体（位数参差错位）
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
          <header className="space-y-3 pb-6" style={{ borderBottom: "1px solid var(--rule)" }}>
            <div className="text-xs font-mono" style={{ color: "var(--ink-3)" }}>
              全局样式 / SHELL &amp; GEOMETRY
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              壳层空间与三档工业圆角尺度
            </h1>
          </header>

          <section id="geo-shell" className="space-y-3 scroll-mt-20">
            <h2 className="text-lg font-semibold">一、Inset Floating Sheet（悬浮内嵌纸面）架构</h2>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: "var(--ink-2)" }}>
              <code>KouAppShell</code> 默认采用外层黑漆托盘（<code>--sh-bg</code>）三面环抱右侧悬浮圆角白纸视口（<code>margin: 8px 8px 8px 0; border-radius: 10px</code>）。这种建筑级层次让应用无需在内容区画满卡片边框，天然拥有稳重边界感；同时也支持一键切换为传统 <code>flush</code> 齐平直通分栏。
            </p>
          </section>

          <section id="geo-radius" className="space-y-4 scroll-mt-20">
            <h2 className="text-lg font-semibold">二、三档圆角几何 Token</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {[
                { name: "sharp · 0px 瑞士直角", r: "0px", desc: "适合极高密度量化交易与硬核终端工具。" },
                { name: "crisp · 6px 精密倒角（默认）", r: "6px", desc: "重工金属器物的微倒角手感，兼具锐度与亲和力。" },
                { name: "soft · 12px 现代温润", r: "12px", desc: "适合面向广泛业务人员的协同门户与知识库。" }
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
          <header className="space-y-3 pb-6" style={{ borderBottom: "1px solid var(--rule)" }}>
            <div className="text-xs font-mono" style={{ color: "var(--ink-3)" }}>
              设计哲学 / DO &amp; DON&apos;T
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              视觉戒律与正反例对照
            </h1>
          </header>

          <section id="ap-buttons" className="grid grid-cols-1 md:grid-cols-2 gap-5 scroll-mt-20">
            <div className="kou-well p-5 space-y-3">
              <div className="text-xs font-semibold">✓ 推荐（Do）：唯一实心主印记 + 墨线退避</div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <KouButton variant="secondary" size="sm">导出 CSV</KouButton>
                <KouButton variant="secondary" size="sm">筛选条件</KouButton>
                <KouButton variant="primary" size="sm">签发简报</KouButton>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <KouChip mono alertDot>P0 阻断</KouChip>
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
                ✕ 禁止（Don&apos;t）：多个彩色实心按钮抢戏 + 红绿胶囊汤
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="px-2.5 py-1 rounded bg-blue-600 text-white">导出 CSV</span>
                <span className="px-2.5 py-1 rounded bg-indigo-600 text-white">筛选条件</span>
                <span className="px-2.5 py-1 rounded bg-emerald-600 text-white">签发简报</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700">高危</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">警告</span>
                <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700">正常</span>
                <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">AI标签</span>
              </div>
            </div>
          </section>

          <section id="ap-kpi" className="kou-well p-5 space-y-2 text-xs scroll-mt-20">
            <div className="font-semibold text-sm">首屏布局铁律</div>
            <p className="leading-relaxed" style={{ color: "var(--ink-2)" }}>
              凡遇到大盘概览页，严禁一上来画 4 个一模一样的圆角白卡片横排。必须提炼出 1 个最核心的决策总分或吞吐指标放入 <code>&lt;KouFocalMetric /&gt;</code> 左侧 <code>56px</code> 锚点位，将其余 3~4 个支撑指标收纳进右侧无外框的 1px 水平细线规格台账中。
            </p>
          </section>
        </article>
      ) : null}
    </DocThreeColumnLayout>
  );
}
