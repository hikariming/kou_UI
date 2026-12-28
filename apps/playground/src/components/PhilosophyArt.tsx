import type { ReactNode } from "react";

/* Every drawing uses theme variables, so it follows the accent and dark mode. */

const WELL = "var(--vp-well)";
const PAPER = "var(--vp-bg)";
const INK = "var(--ink-1)";
const SOFT = "var(--ink-3)";
const RULE = "var(--rule-strong)";
const SEAL = "var(--accent)";
const ALERT = "var(--mark-alert)";
const TRAY = "var(--sh-bg)";

/* ---------- Overview: the four layers of a page ---------- */

const PLANE_W = 210;
const PLANE_H = 136;
const LAYER_GAP = 74;
/** The top layer floats higher, so the seal clears the writing below it. */
const SEAL_LIFT = 46;
const ORIGIN_X = 128;
const TOP_Y = 8;
const VIEW_W = 330;
const VIEW_H = 456;
const COS = 0.866;

const LAYERS = [
  { name: "一方印", text: "主题色只落一处" },
  { name: "字与留白", text: "细线分区，疏密有致" },
  { name: "一张纸", text: "圆角白纸，单独滚动" },
  { name: "深色底框", text: "四面留边，托住这张纸" }
] as const;

function layerY(index: number): number {
  return TOP_Y + index * LAYER_GAP + (index > 0 ? SEAL_LIFT : 0);
}

/** Height of a layer's right corner, where its label is attached. */
function cornerY(index: number): number {
  return layerY(index) + PLANE_W / 2;
}

function Plane({ index, children }: { index: number; children: ReactNode }) {
  return (
    <g transform={`matrix(${COS} 0.5 ${-COS} 0.5 ${ORIGIN_X} ${layerY(index)})`}>{children}</g>
  );
}

function Ghost() {
  return (
    <rect width={PLANE_W} height={PLANE_H} rx="8" fill="none" stroke={RULE} strokeDasharray="3 4" />
  );
}

export function LayersFigure() {
  const right = ORIGIN_X + PLANE_W * COS;
  const left = ORIGIN_X - PLANE_H * COS;
  const sealX = ORIGIN_X + (179 - 120) * COS;
  const sealDy = (179 + 120) / 2;
  return (
    <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] sm:grid-cols-2">
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="block w-full" aria-hidden="true">
        {[[right, PLANE_W / 2], [left, PLANE_H / 2]].map(([x, dy]) => (
          <line key={x} x1={x} x2={x} y1={layerY(0) + dy} y2={layerY(3) + dy} stroke={RULE} strokeDasharray="2 4" />
        ))}
        <Plane index={3}>
          <rect x="7" y="7" width={PLANE_W} height={PLANE_H} rx="8" fill={TRAY} opacity="0.35" />
          <rect width={PLANE_W} height={PLANE_H} rx="8" fill={TRAY} stroke={RULE} />
          {[18, 34, 46, 58, 70, 82].map((y, i) => (
            <rect key={y} x="10" y={y} width={i === 0 ? 24 : 30 - (i % 3) * 5} height="3.5" rx="1.5" fill="var(--sh-fg)" opacity={i === 2 ? 0.95 : 0.4} />
          ))}
        </Plane>
        <Plane index={2}>
          <rect x="50" y="6" width={PLANE_W - 56} height={PLANE_H - 12} rx="7" fill={PAPER} stroke={RULE} />
        </Plane>
        <Plane index={1}>
          <Ghost />
          <rect x="62" y="20" width="58" height="7" rx="2" fill={INK} />
          {[44, 62, 80, 98].map((y, i) => (
            <g key={y}>
              <line x1="62" x2="192" y1={y - 7} y2={y - 7} stroke={RULE} />
              <rect x="62" y={y} width={[44, 34, 50, 38][i]} height="4" rx="2" fill={SOFT} />
              <rect x="166" y={y} width="26" height="4" rx="2" fill={INK} />
            </g>
          ))}
          <rect x="164" y="112" width="30" height="16" rx="3" fill="none" stroke={SEAL} strokeDasharray="2 2" />
        </Plane>
        <line x1={sealX} x2={sealX} y1={layerY(0) + sealDy} y2={layerY(1) + sealDy} stroke={SEAL} strokeDasharray="2 4" />
        <Plane index={0}>
          <Ghost />
          <rect x="164" y="112" width="30" height="16" rx="3" fill={SEAL} />
          <rect x="172" y="118.5" width="14" height="3" rx="1.5" fill="var(--accent-fg)" />
        </Plane>
        {LAYERS.map((layer, i) => (
          <g key={layer.name}>
            <line x1={right + 4} x2={VIEW_W} y1={cornerY(i)} y2={cornerY(i)} stroke={SOFT} />
            <circle cx={right} cy={cornerY(i)} r="2.5" fill={i === 0 ? SEAL : INK} />
          </g>
        ))}
      </svg>
      <ol className="relative">
        {LAYERS.map((layer, i) => (
          <li
            key={layer.name}
            className="absolute left-3 right-0"
            style={{ top: `${(cornerY(i) / VIEW_H) * 100}%`, transform: "translateY(-0.7em)" }}
          >
            <div className="text-sm font-semibold leading-snug">{layer.name}</div>
            <div className="text-xs sm:text-[13px] leading-snug" style={{ color: "var(--ink-2)" }}>
              {layer.text}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Sources: where an idea comes from, and what it becomes ---------- */

function Scene({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 240 150" className="block w-full" style={{ borderRadius: "var(--panel-radius)" }} aria-hidden="true">
      <rect width="240" height="150" fill={WELL} />
      {children}
    </svg>
  );
}

/** A small page: dark tray, sidebar and one sheet. The sheet spans x 62–222, y 21–129. */
function MiniPage({ children }: { children: ReactNode }) {
  return (
    <Scene>
      <rect x="14" y="16" width="212" height="118" rx="7" fill={TRAY} stroke={RULE} strokeWidth="0.75" />
      {[27, 42, 51, 60, 69].map((y, i) => (
        <rect key={y} x="22" y={y} width={[20, 28, 22, 26, 18][i]} height="3" rx="1.5" fill="var(--sh-fg)" opacity={i === 1 ? 0.95 : 0.4} />
      ))}
      <rect x="62" y="21" width="159" height="108" rx="5" fill={PAPER} />
      {children}
    </Scene>
  );
}

const ROCKS = [
  { x: 84, y: 62, rings: 5, path: "M-15 6C-16-3-8-12 1-11 10-11 16-4 15 4 14 10-14 12-15 6Z" },
  { x: 184, y: 104, rings: 3, path: "M-9 4C-9-3-4-7 1-7 7-6 10-1 9 3 8 7-9 8-9 4Z" }
] as const;

function RakedGarden() {
  return (
    <Scene>
      {Array.from({ length: 21 }, (_, i) => (
        <line key={i} x1="0" x2="240" y1={5 + i * 7} y2={5 + i * 7} stroke={RULE} />
      ))}
      {ROCKS.map((rock) => (
        <g key={rock.x} transform={`translate(${rock.x} ${rock.y})`}>
          {Array.from({ length: rock.rings }, (_, i) => {
            const n = rock.rings - i;
            const base = rock.rings > 3 ? 15 : 9;
            return (
              <ellipse key={n} rx={base + n * 7} ry={base * 0.72 + n * 6} fill={i === 0 ? WELL : "none"} stroke={RULE} />
            );
          })}
          <path d={rock.path} fill={INK} />
        </g>
      ))}
    </Scene>
  );
}

function QuietPage() {
  return (
    <MiniPage>
      <rect x="76" y="34" width="46" height="6" rx="2" fill={INK} />
      {[58, 76, 94, 112].map((y, i) => (
        <g key={y}>
          <line x1="76" x2="207" y1={y - 8} y2={y - 8} stroke={RULE} />
          <rect x="76" y={y - 1} width={[34, 46, 28, 40][i]} height="3" rx="1.5" fill={SOFT} />
          <rect x={207 - [26, 18, 30, 22][i]} y={y - 1} width={[26, 18, 30, 22][i]} height="3" rx="1.5" fill={INK} />
        </g>
      ))}
    </MiniPage>
  );
}

/** Brush columns as [x, [y, length][]]. */
const COLUMNS: readonly (readonly [number, readonly (readonly [number, number])[]])[] = [
  [96, [[26, 16], [47, 10], [62, 20], [87, 12]]],
  [80, [[26, 10], [41, 18], [64, 12], [81, 22]]],
  [64, [[26, 20], [51, 12], [68, 16]]]
];

function ScrollAndSeal() {
  return (
    <Scene>
      <rect x="26" y="12" width="92" height="126" fill={TRAY} />
      <rect x="22" y="9" width="100" height="4" rx="2" fill={INK} />
      <rect x="22" y="137" width="100" height="4" rx="2" fill={INK} />
      <rect x="33" y="18" width="78" height="114" fill={PAPER} />
      <path d="M55 108 148 39M55 121 148 111" stroke={RULE} strokeDasharray="2 3" />
      {COLUMNS.map(([x, strokes]) =>
        strokes.map(([y, length]) => (
          <line key={`${x}-${y}`} x1={x} x2={x} y1={y} y2={y + length - 5} stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        ))
      )}
      <rect x="42" y="108" width="13" height="13" rx="1.5" fill={SEAL} />
      <rect x="148" y="39" width="72" height="72" rx="5" fill={SEAL} />
      {/* Carved strokes laid out like a page: a side column, a title and rows. */}
      <g fill="none" stroke="var(--accent-fg)" strokeWidth="4.5" strokeLinecap="square">
        <rect x="156" y="47" width="56" height="56" />
        <path d="M173 47V103M181 60H204M181 73H204V90H181M181 73V90" />
        <path d="M164 60V60.1M164 73V73.1M164 86V86.1" />
      </g>
    </Scene>
  );
}

function OneSealPage() {
  return (
    <MiniPage>
      <rect x="76" y="34" width="52" height="6" rx="2" fill={INK} />
      {[54, 63, 72].map((y, i) => (
        <rect key={y} x="76" y={y} width={[126, 112, 74][i]} height="3" rx="1.5" fill={SOFT} opacity="0.7" />
      ))}
      <rect x="132" y="104" width="34" height="14" rx="3" fill="none" stroke={RULE} />
      <rect x="140" y="109.5" width="18" height="3" rx="1.5" fill={SOFT} />
      <rect x="173" y="104" width="34" height="14" rx="3" fill={SEAL} />
      <rect x="181" y="109.5" width="18" height="3" rx="1.5" fill="var(--accent-fg)" />
    </MiniPage>
  );
}

const TICKS = 41;
const ALERT_FROM = 34;

function polar(radius: number, turn: number): readonly [number, number] {
  const angle = Math.PI * (1 + turn);
  return [120 + radius * Math.cos(angle), 116 + radius * Math.sin(angle)];
}

function Gauge() {
  const [tipX, tipY] = polar(74, 0.64);
  const [tailX, tailY] = polar(-14, 0.64);
  const [arcX, arcY] = polar(64, ALERT_FROM / (TICKS - 1));
  return (
    <Scene>
      {Array.from({ length: TICKS }, (_, i) => {
        const turn = i / (TICKS - 1);
        const major = i % 5 === 0;
        const [x1, y1] = polar(92, turn);
        const [x2, y2] = polar(major ? 78 : 85, turn);
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i >= ALERT_FROM ? ALERT : major ? INK : SOFT} strokeWidth={major ? 1.75 : 1} />
        );
      })}
      <path d={`M56 116A64 64 0 0 1 ${arcX} ${arcY}`} fill="none" stroke={RULE} />
      <path d={`M${arcX} ${arcY}A64 64 0 0 1 184 116`} fill="none" stroke={ALERT} strokeWidth="2.5" />
      <line x1={tailX} y1={tailY} x2={tipX} y2={tipY} stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="120" cy="116" r="6" fill={INK} />
      <circle cx="120" cy="116" r="2" fill={WELL} />
      <line x1="20" x2="220" y1="134" y2="134" stroke={RULE} />
    </Scene>
  );
}

const READINGS = ["12,480", "9,615", "871", "10,302"] as const;
const ODD_ROW = 2;
const DIGIT_W = 7;

function ReadingsPage() {
  return (
    <MiniPage>
      {Array.from({ length: 7 }, (_, i) => (
        <line key={i} x1={207 - i * DIGIT_W} x2={207 - i * DIGIT_W} y1="30" y2="120" stroke={RULE} strokeWidth="0.6" />
      ))}
      {READINGS.map((value, i) => {
        const y = 46 + i * 22;
        const odd = i === ODD_ROW;
        return (
          <g key={value}>
            {i > 0 ? <line x1="76" x2="207" y1={y - 14} y2={y - 14} stroke={RULE} /> : null}
            <rect x="76" y={y - 5} width={[36, 30, 34, 28][i]} height="3" rx="1.5" fill={SOFT} />
            {odd ? <circle cx="146" cy={y - 3.5} r="3" fill={ALERT} /> : null}
            <text x="207" y={y} textAnchor="end" textLength={value.length * DIGIT_W} className="font-mono" fontSize="11.5" fontWeight="600" fill={odd ? ALERT : INK}>
              {value}
            </text>
          </g>
        );
      })}
    </MiniPage>
  );
}

const SOURCES: readonly {
  name: string;
  text: string;
  from: string;
  to: string;
  art: ReactNode;
  page: ReactNode;
}[] = [
  {
    name: "京都",
    text: "克制与柔和。少用颜色，多留空白，边界用细线轻轻带过，让人能长时间看下去。",
    from: "枯山水的耙痕",
    to: "细线和留白",
    art: <RakedGarden />,
    page: <QuietPage />
  },
  {
    name: "西泠印社",
    text: "方寸之间的章法。一幅字画最后才落一方印。界面也一样：先排好内容，再决定主题色落在哪里。",
    from: "字画上的一方印",
    to: "唯一的主按钮",
    art: <ScrollAndSeal />,
    page: <OneSealPage />
  },
  {
    name: "工业现场",
    text: "准确与可靠。读数要对齐，异常要醒目，同样的东西每次都在同样的位置。",
    from: "仪表的刻度和红区",
    to: "对齐的数字，标红的异常",
    art: <Gauge />,
    page: <ReadingsPage />
  }
];

export function SourceFigures() {
  return (
    <div className="space-y-12">
      {SOURCES.map((item) => (
        <div key={item.name} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-x-4 gap-y-1 text-sm leading-relaxed">
            <h3 className="sm:col-span-3 font-semibold">{item.name}</h3>
            <p className="sm:col-span-9" style={{ color: "var(--ink-2)" }}>{item.text}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              { label: "取自", caption: item.from, figure: item.art },
              { label: "变成", caption: item.to, figure: item.page }
            ].map((side) => (
              <figure key={side.label} className="space-y-2">
                {side.figure}
                <figcaption>
                  <span style={{ color: "var(--ink-3)" }}>{side.label}</span>
                  <span className="ml-2">{side.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Rules: one small drawing each, on a 120 × 64 grid ---------- */

const RULES: readonly { text: string; art: ReactNode }[] = [
  {
    text: "每个页面最多一个主按钮，其余按钮用描边或纯文字。",
    art: (
      <>
        <rect x="6" y="24" width="30" height="16" rx="3" fill="none" stroke={RULE} />
        <rect x="43" y="24" width="30" height="16" rx="3" fill="none" stroke={RULE} />
        <rect x="80" y="24" width="34" height="16" rx="3" fill={SEAL} />
      </>
    )
  },
  {
    text: "状态用描边标签表示，只有异常才加红点。",
    art: [8, 26, 44].map((y, i) => (
      <g key={y}>
        <rect x="6" y={y + 4} width={[42, 34, 38][i]} height="3" rx="1.5" fill={SOFT} />
        <rect x="80" y={y} width="34" height="12" rx="3" fill="none" stroke={RULE} />
        <rect x={i === 1 ? 93 : 87} y={y + 4.5} width={i === 1 ? 15 : 20} height="3" rx="1.5" fill={SOFT} />
        {i === 1 ? <circle cx="87" cy={y + 6} r="2.5" fill={ALERT} /> : null}
      </g>
    ))
  },
  {
    text: "汇报页面先突出一个最重要的指标；日常看板可以并排，一行最多四个。",
    art: (
      <>
        <text x="4" y="45" className="font-mono" fontSize="34" fontWeight="600" letterSpacing="-1.5" fill={INK}>87%</text>
        <line x1="76" x2="76" y1="12" y2="52" stroke={RULE} />
        {[16, 30, 44].map((y) => (
          <rect key={y} x="86" y={y} width="28" height="3" rx="1.5" fill={SOFT} />
        ))}
      </>
    )
  },
  {
    text: "图表默认只用主题色的深浅。几组数据互不相关时才用不同颜色，最多五种。",
    art: (
      <>
        {[20, 31, 40, 50].map((h, i) => (
          <rect key={h} x={14 + i * 25} y={57 - h} width="17" height={h} rx="2" fill={`var(--h${i + 2})`} />
        ))}
        <line x1="4" x2="116" y1="58" y2="58" stroke={RULE} />
      </>
    )
  },
  {
    text: "深色底框四面留边，内容都放在一张圆角的纸上，只有纸会滚动。",
    art: (
      <>
        <rect x="10" y="4" width="100" height="56" rx="6" fill={TRAY} stroke={RULE} strokeWidth="0.75" />
        <rect x="34" y="8" width="72" height="48" rx="4" fill={PAPER} />
        <rect x="100" y="14" width="2.5" height="16" rx="1.25" fill={SOFT} />
      </>
    )
  },
  {
    text: "内容用细线和留白分区。只有看板卡片这类独立的东西才加边框，不在卡片里再套卡片。",
    art: [12, 32, 52].map((y, i) => (
      <g key={y}>
        {i > 0 ? <line x1="6" x2="114" y1={y - 10} y2={y - 10} stroke={RULE} /> : null}
        <rect x="6" y={y - 1.5} width={[40, 30, 46][i]} height="3" rx="1.5" fill={SOFT} />
        <rect x="92" y={y - 1.5} width="22" height="3" rx="1.5" fill={INK} />
      </g>
    ))
  },
  {
    text: "数字、编号、日期和时间用等宽字体。字号不小于 12px。",
    art: ["1,408", "9,615"].map((value, row) =>
      Array.from(value).map((char, i) => (
        <g key={`${row}-${i}`}>
          <rect x={12.5 + i * 19} y={6 + row * 26} width="19" height="26" fill="none" stroke={RULE} strokeWidth="0.75" />
          <text x={22 + i * 19} y={25 + row * 26} textAnchor="middle" className="font-mono" fontSize="17" fontWeight="600" fill={INK}>{char}</text>
        </g>
      ))
    )
  },
  {
    text: "只有浮层才用阴影，不用渐变、光晕和玻璃效果。",
    art: (
      <>
        <rect x="10" y="6" width="78" height="46" rx="4" fill="none" stroke={RULE} />
        {[16, 25, 34].map((y) => (
          <rect key={y} x="18" y={y} width="34" height="3" rx="1.5" fill={SOFT} opacity="0.6" />
        ))}
        <rect x="58" y="22" width="52" height="34" rx="4" fill="var(--vp-raised)" stroke={RULE} strokeWidth="0.75" style={{ filter: "drop-shadow(0 4px 5px rgba(0,0,0,0.22))" }} />
        <rect x="66" y="31" width="30" height="3" rx="1.5" fill={INK} />
        <rect x="66" y="41" width="22" height="3" rx="1.5" fill={SOFT} />
      </>
    )
  },
  {
    text: "动效只用来解释变化，大约 0.2 秒。",
    art: (
      <>
        <line x1="6" x2="114" y1="48" y2="48" stroke={RULE} />
        {[8, 26, 50].map((x, i) => (
          <rect key={x} x={x} y="22" width="26" height="18" rx="3" fill={i === 0 ? WELL : "none"} stroke={SEAL} strokeDasharray="2 2.5" opacity={0.4 + i * 0.2} />
        ))}
        <rect x="86" y="22" width="26" height="18" rx="3" fill={SEAL} />
        <path d="M21 52V56H99V52" fill="none" stroke={SOFT} />
      </>
    )
  }
];

export function RuleFigures() {
  return (
    <ul className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-8">
      {RULES.map((rule) => (
        <li key={rule.text} className="text-[13px] leading-relaxed">
          <div className="px-4 py-5 flex justify-center" style={{ backgroundColor: WELL, borderRadius: "var(--panel-radius)" }}>
            <svg viewBox="0 0 120 64" className="block w-full max-w-[168px]" aria-hidden="true">{rule.art}</svg>
          </div>
          <p className="mt-3">{rule.text}</p>
        </li>
      ))}
    </ul>
  );
}
