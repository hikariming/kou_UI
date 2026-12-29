import type { ReactNode } from "react";
import { INK, ON_SEAL, PAPER, RULE, SEAL, SOFT, WELL } from "./artColors.js";
import { Bar, Box, Cursor, LIFT, Line, Num, Tick } from "./artParts.js";

/** Drawings for fields, trees, lists and messages, on the same 160 × 100 grid */
export const ENTRY_ART: Readonly<Record<string, ReactNode>> = {
  "number-input": (
    <>
      <Box x={22} y={36} w={116} h={28} r={5} />
      <Num x={32} y={55.5} size={14} anchor="start">12.50</Num>
      <path d="M94 36V64M116 36V64" stroke={RULE} />
      <path d="M101.5 50h7" stroke={SOFT} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M123.5 50h7M127 46.5v7" stroke={SEAL} strokeWidth="1.6" strokeLinecap="round" />
    </>
  ),
  "time-picker": (
    <>
      <g style={LIFT}><Box x={36} y={12} w={88} h={76} r={6} fill="var(--vp-raised)" /></g>
      <path d="M80 12V88" stroke={RULE} />
      <rect x="41" y="40" width="34" height="20" rx="4" fill="var(--accent-soft)" />
      <rect x="85" y="40" width="34" height="20" rx="4" fill="var(--accent-soft)" />
      <Num x={58} y={30} anchor="middle" fill={SOFT}>07</Num><Num x={58} y={54} size={12} anchor="middle" fill={SEAL}>08</Num><Num x={58} y={77} anchor="middle" fill={SOFT}>09</Num>
      <Num x={102} y={30} anchor="middle" fill={SOFT}>25</Num><Num x={102} y={54} size={12} anchor="middle" fill={SEAL}>30</Num><Num x={102} y={77} anchor="middle" fill={SOFT}>35</Num>
    </>
  ),
  "multi-select": (
    <>
      <Box x={22} y={14} w={116} h={24} r={5} stroke={SEAL} />
      {[27, 65].map((x) => (
        <g key={x}><Box x={x} y={18.5} w={34} h={15} r={3} fill={WELL} /><Bar x={x + 5} y={24.5} w={16} fill={INK} /><path d={`M${x + 26} 24l4 4m0-4l-4 4`} stroke={SOFT} strokeWidth="1.2" strokeLinecap="round" /></g>
      ))}
      <path d="M105 20V32" stroke={SEAL} strokeWidth="1.4" />
      <g style={LIFT}><Box x={22} y={43} w={116} h={44} r={5} fill="var(--vp-raised)" /></g>
      <rect x="30" y="50" width="11" height="11" rx="2.5" fill={SEAL} /><Tick x={35.5} y={55.5} />
      <Bar x={49} y={54} w={46} fill={INK} />
      <Box x={30.5} y={69} w={10} h={10} r={2.5} /><Bar x={49} y={72.5} w={34} />
    </>
  ),
  tree: (
    <>
      <path d="M28 27V80M48 45V62" stroke={RULE} />
      <path d="M25 19.5l3 3 3-3M45 36.5l3 3 3-3M46.5 74l3 3-3 3" fill="none" stroke={SOFT} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <Bar x={38} y={19.5} w={48} fill={INK} />
      <Bar x={58} y={36.5} w={40} fill={INK} />
      <rect x="54" y="48" width="86" height="16" rx="3.5" fill="var(--accent-soft)" />
      <rect x="54" y="51" width="2" height="10" rx="1" fill={SEAL} />
      <Bar x={64} y={54.5} w={36} fill={SEAL} />
      <Num x={134} y={59} size={8} fill={SEAL}>12</Num>
      <Bar x={58} y={75.5} w={30} />
    </>
  ),
  "tree-select": (
    <>
      <Box x={22} y={14} w={116} h={22} r={5} stroke={SEAL} />
      <Bar x={31} y={23.5} w={20} /><path d="M56 28l3-6M85 28l3-6" stroke={RULE} strokeLinecap="round" /><Bar x={63} y={23.5} w={18} /><Bar x={92} y={23.5} w={22} fill={INK} />
      <path d="M124 23.5l3 3 3-3" fill="none" stroke={SOFT} strokeWidth="1.5" strokeLinecap="round" />
      <g style={LIFT}><Box x={22} y={41} w={116} h={46} r={5} fill="var(--vp-raised)" /></g>
      <path d="M34 53V80" stroke={RULE} />
      <Bar x={42} y={49.5} w={38} fill={INK} />
      <rect x="40" y="58" width="92" height="12" rx="3" fill="var(--accent-soft)" /><Bar x={48} y={62.5} w={42} fill={SEAL} />
      <Bar x={48} y={76} w={32} />
    </>
  ),
  transfer: (
    <>
      <Box x={14} y={16} w={132} h={68} r={6} />
      <path d="M66 16V84M94 16V84M14 32H66M94 32H146" stroke={RULE} />
      <Bar x={22} y={22.5} w={22} fill={INK} /><Bar x={102} y={22.5} w={22} fill={INK} />
      {[42, 56, 70].map((y, i) => (
        <g key={y}>
          {i === 1 ? <><rect x="21" y={y - 4} width="9" height="9" rx="2" fill={SEAL} /><Tick x={25.5} y={y + 0.5} /></> : <Box x={21.5} y={y - 3.5} w={8} h={8} r={2} />}
          <Bar x={35} y={y - 1} w={[22, 25, 18][i] ?? 20} fill={i === 1 ? INK : SOFT} />
          {i < 2 ? <><Box x={101.5} y={y - 3.5} w={8} h={8} r={2} /><Bar x={115} y={y - 1} w={[24, 18][i] ?? 20} /></> : null}
        </g>
      ))}
      <rect x="72" y="42" width="16" height="16" rx="4" fill={SEAL} />
      <path d="M78.5 47l3 3-3 3" fill="none" stroke={ON_SEAL} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  list: (
    <>
      <rect x="16" y="15" width="128" height="23" fill="var(--accent-soft)" /><rect x="16" y="15" width="2" height="23" fill={SEAL} />
      {[26, 50, 74].map((y, i) => (
        <g key={y}>
          <Box x={24} y={y - 6} w={12} h={12} r={3} />
          <Bar x={44} y={y - 5} w={[44, 36, 50][i] ?? 40} fill={INK} /><Bar x={44} y={y + 2.5} w={[58, 48, 38][i] ?? 40} />
          <Num x={138} y={y} size={8} fill={SOFT}>{["14:32", "13:05", "11:47"][i] ?? ""}</Num>
          <Line x1={16} x2={144} y={y + 12} />
        </g>
      ))}
    </>
  ),
  empty: (
    <>
      <path d="M46 62H114M56 62V24a4 4 0 0 1 4-4H100a4 4 0 0 1 4 4V62" fill="none" stroke={RULE} strokeWidth="1.5" strokeLinecap="round" />
      <Bar x={65} y={30} w={30} fill={RULE} /><Bar x={65} y={39} w={30} fill={RULE} /><Bar x={65} y={48} w={14} fill={RULE} />
      <rect x="88" y="46" width="8" height="8" rx="1.8" fill={SEAL} />
      <Bar x={60} y={72} w={40} fill={INK} /><Bar x={50} y={80} w={60} />
    </>
  ),
  toast: (
    <>
      <g opacity="0.5"><Bar x={22} y={18} w={48} h={4} fill={INK} /><Line x1={22} x2={138} y={32} /><Bar x={22} y={40} w={70} /></g>
      <g style={LIFT}><Box x={24} y={54} w={112} h={28} r={6} fill="var(--vp-raised)" /></g>
      <circle cx="38" cy="68" r="6.5" fill={SEAL} /><Tick x={38} y={68} />
      <Bar x={51} y={66.5} w={42} fill={INK} /><Bar x={104} y={66.5} w={22} fill={SEAL} />
    </>
  ),
  tooltip: (
    <>
      <rect x="46" y="20" width="68" height="22" rx="5" fill={INK} />
      <Bar x={56} y={29.5} w={48} fill={PAPER} />
      <Box x={62} y={50} w={36} h={26} r={5} />
      <circle cx="80" cy="63" r="5" fill="none" stroke={SEAL} strokeWidth="1.8" />
      <Cursor x={88} y={66} />
    </>
  ),
  markdown: (
    <>
      <Bar x={18} y={16} w={52} h={5} fill={INK} />
      <Bar x={18} y={29} w={124} /><Bar x={18} y={37} w={88} />
      <path d="M18 50H142M18 62H142M18 74H142" stroke={RULE} />
      <Bar x={18} y={54.5} w={26} fill={INK} /><Bar x={76} y={54.5} w={20} /><Num x={142} y={59} size={8}>312</Num>
      <Bar x={18} y={66.5} w={20} fill={INK} /><Bar x={76} y={66.5} w={26} /><Num x={142} y={71} size={8}>86</Num>
      <rect x="18" y="81" width="2" height="8" fill={SEAL} /><Bar x={26} y={83.5} w={70} />
    </>
  ),
  image: (
    <>
      <Box x={30} y={14} w={100} h={62} r={5} fill={WELL} />
      <circle cx="52" cy="32" r="7" fill={SEAL} />
      <path d="M31 70l27-24 18 15 22-26 31 32v3a5 5 0 0 1-5 5H35a5 5 0 0 1-4-5Z" fill={SOFT} opacity="0.5" />
      <g style={LIFT}><Box x={50} y={68} w={60} h={19} r={5} fill={INK} stroke="none" /></g>
      <path d="M59 77.5h7M77 77.5h7M80.5 74v7M95 77.5a4 4 0 1 0 1.5-3M95.5 72v3h3" fill="none" stroke={PAPER} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  autocomplete: (
    <>
      <Box x={22} y={16} w={116} h={22} r={5} stroke={SEAL} />
      <Bar x={31} y={25.5} w={24} fill={INK} /><path d="M59 21V33" stroke={SEAL} strokeWidth="1.4" />
      <g style={LIFT}><Box x={22} y={43} w={116} h={42} r={5} fill="var(--vp-raised)" /></g>
      <rect x="26" y="47" width="108" height="15" rx="3" fill="var(--accent-soft)" />
      <Bar x={32} y={53} w={24} fill={SEAL} /><Bar x={58} y={53} w={22} fill={INK} /><Bar x={112} y={53} w={16} />
      <Bar x={32} y={71} w={24} fill={SEAL} /><Bar x={58} y={71} w={34} /><Bar x={112} y={71} w={16} />
    </>
  ),
  anchor: (
    <>
      <Bar x={18} y={18} w={30} h={4} fill={INK} /><Bar x={18} y={28} w={66} /><Bar x={18} y={36} w={54} />
      <Line x1={18} x2={92} y={48} />
      <Bar x={18} y={57} w={36} h={4} fill={INK} /><Bar x={18} y={67} w={62} /><Bar x={18} y={75} w={70} /><Bar x={18} y={83} w={40} />
      <path d="M108 16V84" stroke={RULE} /><path d="M108 38V54" stroke={SEAL} strokeWidth="2.4" />
      <Bar x={117} y={24.5} w={22} /><Bar x={117} y={44.5} w={27} fill={INK} /><Bar x={117} y={64.5} w={19} />
    </>
  ),
  watermark: (
    <>
      <Box x={36} y={10} w={88} h={80} r={5} />
      <Bar x={46} y={21} w={34} h={4} fill={INK} />
      {[35, 47, 59, 71].map((y, i) => <Bar key={y} x={46} y={y} w={[66, 58, 68, 40][i] ?? 60} fill={RULE} />)}
      {[[58, 40], [98, 34], [62, 78], [102, 72]].map(([x, y]) => <g key={`${x}-${y}`} transform={`rotate(-22 ${x} ${y})`} opacity="0.55"><Bar x={x! - 15} y={y! - 3.5} w={30} h={4} fill={SEAL} /><Bar x={x! - 9} y={y! + 3} w={18} h={2.5} fill={SEAL} /></g>)}
    </>
  )
};
