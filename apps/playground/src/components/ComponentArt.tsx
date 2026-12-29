import type { ReactNode } from "react";
import { KouBrandMark } from "@kou-ui/react";
import { ALERT, INK, ON_SEAL, PAPER, RULE, SEAL, SOFT, TRAY, WELL } from "./artColors.js";

/* One drawing per component on a 160 × 100 grid. The accent marks what the component is about. */

function Bar({ x, y, w, h = 3, fill = SOFT }: { x: number; y: number; w: number; h?: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={Math.min(h / 2, 2)} fill={fill} />;
}

function Box({ x, y, w, h, r = 4, fill = PAPER, stroke = RULE }: {
  x: number; y: number; w: number; h: number; r?: number; fill?: string; stroke?: string;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} />;
}

function Line({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return <line x1={x1} x2={x2} y1={y} y2={y} stroke={RULE} />;
}

function Num({ x, y, size = 10, fill = INK, anchor = "end", children }: {
  x: number; y: number; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; children: string;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} className="font-mono" fontSize={size} fontWeight="600" fill={fill}>
      {children}
    </text>
  );
}

function Tick({ x, y, color = ON_SEAL }: { x: number; y: number; color?: string }) {
  return (
    <path d={`M${x - 3} ${y}L${x - 0.8} ${y + 2.4} ${x + 3.2} ${y - 2.4}`} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  );
}

function Cursor({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y}l0 13 3.6-3.2 2.4 5.2 2.6-1.2-2.4-5 4.8-.4Z`} fill={INK} stroke={PAPER} strokeWidth="1.2" strokeLinejoin="round" />;
}

const LIFT = { filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.18))" } as const;

/** Arc path around a centre; turns run clockwise from the top. */
function arc(cx: number, cy: number, r: number, from: number, to: number): string {
  const at = (turn: number) => {
    const a = turn * Math.PI * 2 - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  };
  return `M${at(from)}A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${at(to)}`;
}

const HEAT = [
  [1, 1, 2, 3, 2, 1, 1, 2],
  [1, 2, 3, 4, 5, 3, 2, 1],
  [2, 3, 4, 5, 5, 4, 2, 1],
  [1, 2, 3, 4, 3, 2, 1, 1]
] as const;

const ART: Readonly<Record<string, ReactNode>> = {
  button: (
    <>
      <Box x={20} y={25} w={54} h={20} fill={SEAL} stroke="none" />
      <Bar x={34} y={33.5} w={26} fill={ON_SEAL} />
      <Box x={86} y={25} w={54} h={20} />
      <Bar x={100} y={33.5} w={26} fill={INK} />
      <Box x={20} y={55} w={54} h={20} fill="var(--accent-soft)" stroke="none" />
      <Bar x={34} y={63.5} w={26} fill={SEAL} />
      <Bar x={100} y={63.5} w={26} />
      <Cursor x={66} y={38} />
    </>
  ),
  chip: (
    <>
      <Box x={22} y={24} w={54} h={18} />
      <circle cx="32" cy="33" r="3" fill={ALERT} />
      <Bar x={41} y={31.5} w={26} fill={INK} />
      <Box x={84} y={24} w={54} h={18} />
      <Bar x={94} y={31.5} w={34} />
      {["⌘", "K"].map((key, i) => (
        <g key={key}>
          <rect x={54 + i * 28} y="56" width="24" height="24" rx="5" fill={RULE} />
          <Box x={54 + i * 28} y={53.5} w={24} h={23} r={5} />
          <Num x={66 + i * 28} y={69} size={11} anchor="middle">{key}</Num>
        </g>
      ))}
    </>
  ),
  "brand-mark": (
    <>
      <path d="M58 8V92M102 8V92M38 28H122M38 72H122" stroke={RULE} strokeDasharray="2 3" />
      <g transform="translate(58 28)" style={{ color: INK }}>
        <KouBrandMark size={44} />
      </g>
    </>
  ),
  "app-shell": (
    <>
      <Box x={18} y={14} w={124} h={72} r={7} fill={TRAY} />
      {[24, 36, 44, 52].map((y, i) => (
        <rect key={y} x="25" y={y} width={[14, 20, 16, 19][i]} height="3" rx="1.5" fill="var(--sh-fg)" opacity={i === 1 ? 0.95 : 0.4} />
      ))}
      <rect x="52" y="19" width="85" height="62" rx="5" fill={PAPER} />
      <Bar x={61} y={28} w={28} h={5} fill={INK} />
      {[43, 55, 67].map((y) => <Line key={y} x1={61} x2={128} y={y} />)}
      <rect x="21" y="35" width="2" height="5" rx="1" fill={SEAL} />
    </>
  ),
  "viewport-header": (
    <>
      <path d="M18 86V26a6 6 0 0 1 6-6H136a6 6 0 0 1 6 6V86" fill={PAPER} stroke={RULE} />
      <Bar x={28} y={34.5} w={34} h={5} fill={INK} />
      <Box x={84} y={30} w={22} h={14} r={3} />
      <Box x={110} y={30} w={22} h={14} r={3} fill={SEAL} stroke="none" />
      <Bar x={116} y={35.5} w={10} fill={ON_SEAL} />
      <Line x1={18} x2={142} y={54} />
      <g opacity="0.45"><Bar x={28} y={66} w={70} /><Bar x={28} y={76} w={48} /></g>
    </>
  ),
  "focal-metric": (
    <>
      <Num x={14} y={64} size={40} anchor="start">87</Num>
      <Num x={64} y={64} size={16} anchor="start" fill={SOFT}>%</Num>
      <line x1="90" x2="90" y1="24" y2="76" stroke={RULE} />
      {[34, 53, 72].map((y, i) => (
        <g key={y}>
          <Bar x={100} y={y - 5} w={[18, 14, 20][i] ?? 16} />
          <Num x={148} y={y} size={8}>{["12", "4.6", "98"][i] ?? ""}</Num>
        </g>
      ))}
      <Bar x={16} y={75} w={52} h={3} fill={RULE} />
      <Bar x={16} y={75} w={45} h={3} fill={SEAL} />
    </>
  ),
  overlay: (
    <>
      <g opacity="0.5">
        <Box x={14} y={12} w={132} h={76} r={5} />
        {[24, 34, 44, 54, 64, 74].map((y, i) => <Bar key={y} x={22} y={y} w={i % 2 ? 60 : 88} fill={RULE} />)}
      </g>
      <g style={LIFT}><Box x={40} y={26} w={80} h={48} r={6} fill="var(--vp-raised)" /></g>
      <Bar x={50} y={36} w={34} h={4} fill={INK} />
      <Bar x={50} y={46} w={56} />
      <Box x={66} y={57} w={20} h={10} r={2.5} fill="none" />
      <Box x={90} y={57} w={20} h={10} r={2.5} fill={SEAL} stroke="none" />
    </>
  ),
  card: (
    <>
      <Box x={30} y={16} w={100} h={68} r={6} />
      <Bar x={40} y={26} w={30} h={4} fill={INK} />
      {[112, 116, 120].map((x) => <circle key={x} cx={x} cy="28" r="1.3" fill={SOFT} />)}
      <Line x1={30} x2={130} y={37} />
      <circle cx="48" cy="52" r="7" fill={SEAL} />
      <Bar x={61} y={47} w={46} fill={INK} />
      <Bar x={61} y={54} w={32} />
      <Line x1={30} x2={130} y={68} />
      <Bar x={40} y={74.5} w={24} />
    </>
  ),
  input: (
    <>
      <Bar x={22} y={30} w={26} />
      <Box x={19} y={38} w={122} h={28} r={7} fill="var(--accent-soft)" stroke="none" />
      <Box x={22} y={41} w={116} h={22} r={5} stroke={SEAL} />
      <circle cx="34" cy="51" r="3.6" fill="none" stroke={SOFT} strokeWidth="1.5" />
      <path d="M36.8 53.8l3 3" stroke={SOFT} strokeWidth="1.5" strokeLinecap="round" />
      <Bar x={46} y={50.5} w={34} fill={INK} />
      <path d="M84 46V58" stroke={SEAL} strokeWidth="1.5" />
      <Box x={114} y={46} w={17} h={12} r={3} fill={WELL} />
      <Num x={122.5} y={55} size={7.5} anchor="middle" fill={SOFT}>⌘K</Num>
    </>
  ),
  segmented: (
    <>
      <Box x={17} y={36} w={126} h={28} r={7} fill="var(--vp-hover)" />
      <Bar x={27} y={48.5} w={24} />
      <g style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.18))" }}><Box x={60} y={39} w={40} h={22} r={5} fill="var(--vp-raised)" /></g>
      <Bar x={68} y={48.5} w={24} fill={SEAL} />
      <Bar x={109} y={48.5} w={24} />
      <path d="M40 74H72M69 71l3 3-3 3" fill="none" stroke={SOFT} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "command-dialog": (
    <>
      <g style={LIFT}><Box x={26} y={13} w={108} h={72} r={7} fill="var(--vp-raised)" /></g>
      <Num x={35} y={29} size={9} anchor="start" fill={SOFT}>⌘K</Num>
      <path d="M54 21V31" stroke={SEAL} strokeWidth="1.5" />
      <Line x1={26} x2={134} y={37} />
      <Box x={31} y={42} w={98} h={13} r={3} fill="var(--accent-soft)" stroke="none" />
      {[48.5, 62, 75].map((y, i) => (
        <g key={y}>
          <rect x="36" y={y - 3} width="6" height="6" rx="1.5" fill={i === 0 ? SEAL : RULE} />
          <Bar x={48} y={y - 1.5} w={[44, 34, 50][i] ?? 40} fill={i === 0 ? INK : SOFT} />
        </g>
      ))}
      <path d="M121 45.5v3h-6M117 46.5l-2 2 2 2" fill="none" stroke={SEAL} strokeWidth="1.2" />
    </>
  ),
  form: (
    <>
      <Bar x={28} y={15} w={22} />
      <Box x={28} y={22} w={104} h={15} />
      <Bar x={36} y={28} w={36} fill={INK} />
      <Bar x={28} y={44} w={28} />
      <Box x={28} y={51} w={104} h={15} stroke={ALERT} />
      <Bar x={28} y={70} w={46} h={2.5} fill={ALERT} />
      <rect x="28" y="80" width="10" height="10" rx="2.5" fill={SEAL} />
      <Tick x={33} y={85} />
      <Bar x={43} y={83.5} w={26} />
      <rect x="112" y="80" width="20" height="10" rx="5" fill={SEAL} />
      <circle cx="127" cy="85" r="3.6" fill={ON_SEAL} />
    </>
  ),
  "date-picker": (
    <>
      <Box x={34} y={10} w={92} h={80} r={6} />
      <Bar x={44} y={19} w={26} h={4} fill={INK} />
      <path d="M106 18l-3 3 3 3M114 18l3 3-3 3" fill="none" stroke={SOFT} strokeWidth="1.3" strokeLinecap="round" />
      <rect x="67" y="48.5" width="36" height="11" fill="var(--accent-soft)" />
      {Array.from({ length: 28 }, (_, i) => {
        const x = 44 + (i % 7) * 12;
        const y = 40 + Math.floor(i / 7) * 14;
        const end = i === 9 || i === 12;
        return (
          <g key={i}>
            {end ? <rect x={x - 5.5} y={y - 5.5} width="11" height="11" rx="3" fill={SEAL} /> : null}
            <circle cx={x} cy={y} r="1.6" fill={end ? ON_SEAL : i > 9 && i < 12 ? SEAL : SOFT} />
          </g>
        );
      })}
    </>
  ),
  tabs: (
    <>
      <Bar x={22} y={28} w={24} h={4} fill={INK} />
      <Box x={50} y={24.5} w={13} h={11} r={3} fill="var(--accent-soft)" stroke="none" />
      <Num x={56.5} y={33} size={8} anchor="middle" fill={SEAL}>8</Num>
      <Bar x={76} y={28.5} w={22} />
      <Bar x={112} y={28.5} w={22} />
      <Line x1={16} x2={144} y={44} />
      <Bar x={20} y={42.5} w={45} h={2.5} fill={SEAL} />
      {[57, 68, 79].map((y, i) => <Bar key={y} x={22} y={y} w={[96, 78, 108][i] ?? 90} fill={RULE} />)}
    </>
  ),
  pagination: (
    <>
      {["1", "2", "3"].map((n, i) => (
        <g key={n}>
          <Box x={44 + i * 25} y={35} w={21} h={21} r={5} fill={i === 1 ? SEAL : PAPER} stroke={i === 1 ? "none" : RULE} />
          <Num x={54.5 + i * 25} y={49} size={10} anchor="middle" fill={i === 1 ? ON_SEAL : INK}>{n}</Num>
        </g>
      ))}
      <path d="M32 41.5l-4 4 4 4M128 41.5l4 4-4 4" fill="none" stroke={SOFT} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <Bar x={44} y={70} w={71} h={2.5} fill={RULE} />
      <Bar x={68} y={70} w={23} h={2.5} fill={SEAL} />
    </>
  ),
  menu: (
    <>
      <Box x={24} y={10} w={72} h={80} r={6} fill={TRAY} />
      <g fill="var(--sh-fg)">
        <rect x="42" y="20" width="26" height="3" rx="1.5" opacity="0.5" /><rect x="32" y="18.5" width="6" height="6" rx="1.5" opacity="0.5" />
        <rect x="42" y="34" width="30" height="3" rx="1.5" /><rect x="32" y="32.5" width="6" height="6" rx="1.5" />
        <rect x="46" y="59" width="22" height="3" rx="1.5" opacity="0.5" /><rect x="46" y="71" width="28" height="3" rx="1.5" opacity="0.5" />
      </g>
      <path d="M83 34.5l2.5 2.5 2.5-2.5M35 43V77" fill="none" stroke="var(--sh-fg)" strokeOpacity="0.6" />
      <rect x="41" y="43" width="49" height="11" rx="3" fill="var(--sh-active)" />
      <rect x="46" y="47" width="26" height="3" rx="1.5" fill="var(--sh-fg)" />
      <rect x="33.8" y="44" width="2.5" height="9" rx="1.25" fill={SEAL} />
      <path d="M102 50h9M108 47l3 3-3 3" fill="none" stroke={SOFT} strokeLinecap="round" strokeLinejoin="round" />
      <Box x={117} y={10} w={20} h={80} r={6} fill={TRAY} />
      {[20, 34, 48, 62].map((y, i) => <rect key={y} x="123.5" y={y - 1} width="7" height="7" rx="2" fill="var(--sh-fg)" opacity={i === 1 ? 1 : 0.45} />)}
    </>
  ),
  choice: (
    <>
      <circle cx="30" cy="25" r="6.5" fill={PAPER} stroke={SEAL} strokeWidth="1.5" /><circle cx="30" cy="25" r="3" fill={SEAL} />
      <Bar x={42} y={23.5} w={24} fill={INK} />
      <circle cx="90" cy="25" r="6.5" fill={PAPER} stroke={RULE} strokeWidth="1.5" />
      <Bar x={102} y={23.5} w={24} />
      <Bar x={24} y={48.5} w={112} h={3} fill={RULE} />
      <Bar x={24} y={48.5} w={68} h={3} fill={SEAL} />
      <circle cx="92" cy="50" r="6" fill={PAPER} stroke={SEAL} strokeWidth="1.5" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} transform={`translate(${32 + i * 24} 75)`} d="M0-8 2.4-2.6 8-2 3.8 1.9 5 7.5 0 4.6-5 7.5-3.8 1.9-8-2-2.4-2.6Z" fill={i < 4 ? SEAL : "none"} stroke={i < 4 ? SEAL : RULE} strokeLinejoin="round" />
      ))}
    </>
  ),
  "progress-ring": (
    <>
      {[{ x: 50, v: 0.72, c: SEAL, t: "72" }, { x: 110, v: 0.18, c: ALERT, t: "18" }].map((ring) => (
        <g key={ring.t} fill="none" strokeWidth="6">
          <circle cx={ring.x} cy="50" r="21" stroke={RULE} />
          <path d={arc(ring.x, 50, 21, 0, ring.v)} stroke={ring.c} strokeLinecap="round" />
          <g strokeWidth="0"><Num x={ring.x} y={54.5} size={13} anchor="middle" fill={ring.c === ALERT ? ALERT : INK}>{ring.t}</Num></g>
        </g>
      ))}
    </>
  ),
  "data-table": (
    <>
      <Bar x={20} y={18} w={18} h={2.5} /><Bar x={76} y={18} w={16} h={2.5} /><Bar x={122} y={18} w={18} h={2.5} />
      {["12,480", "9,615", "871"].map((value, i) => {
        const y = 40 + i * 20;
        return (
          <g key={value}>
            {i === 1 ? <rect x="14" y={y - 13} width="132" height="20" fill="var(--accent-soft)" /> : null}
            <Line x1={14} x2={146} y={y - 13} />
            <Bar x={20} y={y - 4.5} w={[34, 28, 38][i] ?? 30} fill={INK} />
            <Bar x={76} y={y - 4.5} w={[16, 20, 14][i] ?? 16} />
            <Num x={140} y={y}>{value}</Num>
          </g>
        );
      })}
    </>
  ),
  "trend-chart": (
    <>
      {[24, 42, 60].map((y) => <line key={y} x1="18" x2="142" y1={y} y2={y} stroke={RULE} strokeDasharray="2 3" />)}
      <Line x1={18} x2={142} y={78} />
      <path d="M18 70C34 68 40 58 54 60S76 50 90 52 114 44 142 46" fill="none" stroke={SOFT} strokeWidth="1.5" strokeDasharray="4 3" />
      <path d="M18 66C32 62 40 44 54 46S78 58 92 40 118 28 142 22" fill="none" stroke={SEAL} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M92 18V78" stroke={SOFT} />
      <circle cx="92" cy="40" r="4" fill={SEAL} stroke={WELL} strokeWidth="2" />
      {[18, 49, 80, 111, 142].map((x) => <path key={x} d={`M${x} 78v3`} stroke={RULE} />)}
    </>
  ),
  heatmap: (
    <>
      {HEAT.map((row, r) => row.map((level, c) => (
        <rect key={`${r}-${c}`} x={19 + c * 15.5} y={20 + r * 15.5} width="13.5" height="13.5" rx="2" fill={`var(--h${level})`} />
      )))}
    </>
  ),
  charts: (
    <>
      <Line x1={14} x2={70} y={76} />
      {[22, 36, 30, 48].map((h, i) => <rect key={h} x={17 + i * 13.5} y={76 - h} width="10" height={h} rx="1.5" fill={i === 3 ? SEAL : "var(--h3)"} />)}
      <g fill="none" strokeWidth="11">
        <path d={arc(114, 52, 21, 0.01, 0.48)} stroke="var(--h5)" />
        <path d={arc(114, 52, 21, 0.5, 0.76)} stroke="var(--h4)" />
        <path d={arc(114, 52, 21, 0.78, 0.99)} stroke="var(--h3)" />
      </g>
    </>
  ),
  feedback: (
    <>
      <Box x={18} y={18} w={124} h={26} r={5} />
      <circle cx="32" cy="31" r="6" fill={ALERT} />
      <path d="M32 27.5v4M32 34v.2" stroke={PAPER} strokeWidth="1.6" strokeLinecap="round" />
      <Bar x={45} y={26} w={48} fill={INK} /><Bar x={45} y={33} w={74} />
      <circle cx="32" cy="66" r="10" fill={SEAL} /><Tick x={32} y={66} />
      <Bar x={52} y={59} w={34} fill={INK} />
      <Num x={142} y={63} size={9}>64%</Num>
      <Bar x={52} y={70} w={90} h={4} fill={RULE} /><Bar x={52} y={70} w={58} h={4} fill={SEAL} />
    </>
  ),
  steps: (
    <>
      <path d="M30 42H80" stroke={SEAL} strokeWidth="1.5" /><path d="M80 42H130" stroke={RULE} strokeWidth="1.5" />
      <circle cx="30" cy="42" r="10" fill={SEAL} /><Tick x={30} y={42} />
      <circle cx="80" cy="42" r="13.5" fill="var(--accent-soft)" />
      <circle cx="80" cy="42" r="10" fill={PAPER} stroke={SEAL} strokeWidth="1.5" />
      <Num x={80} y={45.5} anchor="middle" fill={SEAL}>2</Num>
      <circle cx="130" cy="42" r="10" fill={PAPER} stroke={RULE} strokeWidth="1.5" />
      <Num x={130} y={45.5} anchor="middle" fill={SOFT}>3</Num>
      <Bar x={19} y={64} w={22} /><Bar x={67} y={64} w={26} fill={INK} /><Bar x={119} y={64} w={22} />
    </>
  ),
  forensics: (
    <>
      <Box x={14} y={14} w={132} h={72} r={6} />
      <path d="M62 14h78a6 6 0 0 1 6 6v60a6 6 0 0 1-6 6H62Z" fill="var(--code-bg)" />
      <rect x="14.5" y="35" width="47" height="18" fill="var(--accent-soft)" />
      <rect x="14.5" y="35" width="2.5" height="18" fill={SEAL} />
      {[25, 44, 63].map((y, i) => (
        <g key={y}><Bar x={22} y={y - 3.5} w={[28, 32, 24][i] ?? 26} fill={i === 1 ? INK : SOFT} /><Bar x={22} y={y + 2} w={16} h={2} fill={RULE} /></g>
      ))}
      <rect x="62" y="40" width="84" height="11" fill="var(--code-hl)" />
      {[24, 34, 44, 54, 64, 74].map((y, i) => (
        <rect key={y} x={[70, 77, 77, 84, 77, 70][i]} y={y} width={[34, 46, 54, 30, 40, 16][i]} height="3" rx="1.5" fill="var(--code-fg)" opacity={i === 2 ? 0.95 : 0.4} />
      ))}
      <path d="M54 44H62" stroke={SEAL} />
    </>
  ),
  chat: (
    <>
      <rect x="78" y="14" width="66" height="17" rx="5" fill="var(--accent-soft)" />
      <Bar x={86} y={21} w={50} fill={INK} />
      <Bar x={16} y={41} w={82} fill={INK} /><Bar x={16} y={49} w={64} />
      <Num x={16} y={61.5} size={7} anchor="start" fill={SEAL}>1</Num><Bar x={23} y={57.5} w={28} h={2} />
      <Box x={14} y={69} w={132} h={20} r={6} />
      <Bar x={22} y={77.5} w={44} fill={RULE} />
      <rect x="129" y="72" width="14" height="14" rx="3.5" fill={SEAL} />
      <path d="M136 82.5v-7M133 78.4l3-3 3 3" fill="none" stroke={ON_SEAL} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  "theme-studio": (
    <>
      {[TRAY, PAPER, SEAL].map((color, i) => (
        <g key={color}>
          <circle cx="32" cy={26 + i * 24} r="8.5" fill={color} stroke={RULE} />
          <path d={`M44 ${26 + i * 24}C56 ${26 + i * 24} 56 50 68 50`} fill="none" stroke={RULE} />
        </g>
      ))}
      <Box x={70} y={20} w={74} h={60} r={6} fill={TRAY} />
      <rect x="89" y="24" width="51" height="52" rx="4" fill={PAPER} />
      {[31, 39, 46].map((y) => <rect key={y} x="75" y={y} width="9" height="2.5" rx="1.25" fill="var(--sh-fg)" opacity="0.6" />)}
      <Bar x={95} y={32} w={20} h={4} fill={INK} /><Bar x={95} y={42} w={36} /><Bar x={95} y={49} w={28} />
      <Box x={114} y={61} w={20} h={9} r={2.5} fill={SEAL} stroke="none" />
    </>
  ),
  drawer: (
    <>
      <g opacity="0.55">
        <Box x={14} y={14} w={132} h={72} r={6} />
        {[26, 38, 50, 62, 74].map((y) => <Bar key={y} x={23} y={y} w={44} fill={RULE} />)}
      </g>
      <g style={LIFT}><path d="M84 14h56a6 6 0 0 1 6 6v60a6 6 0 0 1-6 6H84Z" fill="var(--vp-raised)" stroke={RULE} /></g>
      <Bar x={93} y={24} w={24} h={4} fill={INK} />
      <path d="M133 23l5 5M138 23l-5 5" stroke={SOFT} strokeWidth="1.3" strokeLinecap="round" />
      <Bar x={93} y={38} w={42} /><Bar x={93} y={47} w={34} /><Bar x={93} y={56} w={38} />
      <Box x={113} y={69} w={24} h={10} r={2.5} fill={SEAL} stroke="none" />
      <path d="M79 50H68M71 47l-3 3 3 3" fill="none" stroke={SEAL} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  )
};

export function ComponentArt({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 160 100" className="block w-full" aria-hidden="true">
      {ART[id]}
    </svg>
  );
}
