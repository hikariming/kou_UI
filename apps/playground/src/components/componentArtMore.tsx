import type { ReactNode } from "react";
import { INK, PAPER, RULE, SEAL, SOFT, WELL } from "./artColors.js";
import { Bar, Box, LIFT, Line, Num } from "./artParts.js";

/** Drawings for the newest fields, layouts and comments, on the same 160 × 100 grid */
export const MORE_ART: Readonly<Record<string, ReactNode>> = {
  "tag-input": (
    <>
      <Bar x={22} y={24} w={28} />
      <Box x={22} y={33} w={116} h={44} r={5} stroke={SEAL} />
      {[[28, 39, 44], [76, 39, 38], [28, 58, 38]].map(([x = 0, y = 0, w = 0]) => (
        <g key={`${x}-${y}`}>
          <Box x={x} y={y} w={w} h={13} r={3} fill={WELL} />
          <Bar x={x + 6} y={y + 5} w={w - 20} fill={INK} />
          <path d={`M${x + w - 9} ${y + 4.5}l4 4m0-4l-4 4`} stroke={SOFT} strokeWidth="1.2" strokeLinecap="round" />
        </g>
      ))}
      <path d="M73 58.5V70.5" stroke={SEAL} strokeWidth="1.4" />
    </>
  ),
  mention: (
    <>
      <Box x={22} y={12} w={116} h={36} r={5} stroke={SEAL} />
      <Bar x={31} y={21} w={82} />
      <Bar x={31} y={33.5} w={28} />
      <Num x={64} y={39} size={11} fill={SEAL} anchor="start">@</Num>
      <path d="M75 29V41" stroke={SEAL} strokeWidth="1.4" />
      <g style={LIFT}><Box x={52} y={52} w={76} h={38} r={5} fill="var(--vp-raised)" /></g>
      <rect x="56" y="56" width="68" height="14" rx="3" fill="var(--accent-soft)" />
      <circle cx="64" cy="63" r="4" fill={SEAL} /><Bar x={73} y={61.5} w={28} fill={INK} />
      <circle cx="64" cy="79" r="4" fill={SOFT} /><Bar x={73} y={77.5} w={34} />
    </>
  ),
  "code-input": (
    <>
      {["2", "4", "6"].map((digit, i) => (
        <g key={digit}>
          <Box x={20 + i * 20.5} y={36} w={17} h={26} r={3.5} />
          <Num x={28.5 + i * 20.5} y={53.5} size={13} anchor="middle">{digit}</Num>
        </g>
      ))}
      <rect x="79.5" y="34" width="21" height="30" rx="5.5" fill="var(--accent-soft)" />
      <Box x={81.5} y={36} w={17} h={26} r={3.5} stroke={SEAL} />
      <path d="M90 43V55" stroke={SEAL} strokeWidth="1.4" />
      <Box x={102} y={36} w={17} h={26} r={3.5} /><Box x={122.5} y={36} w={17} h={26} r={3.5} />
    </>
  ),
  split: (
    <>
      <Box x={18} y={16} w={124} h={68} r={5} />
      <Bar x={27} y={26} w={28} fill={INK} />
      {[38, 50, 62, 74].map((y) => <Bar key={y} x={27} y={y} w={y % 24 === 2 ? 30 : 24} />)}
      <path d="M70 16V84" stroke={SEAL} strokeWidth="1.4" />
      <rect x="67" y="40" width="6" height="20" rx="3" fill={SEAL} />
      <path d="M61 46l-4 4 4 4M79 46l4 4-4 4" fill="none" stroke={SEAL} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <Bar x={92} y={26} w={36} fill={INK} /><Bar x={92} y={38} w={40} /><Bar x={92} y={66} w={40} /><Bar x={92} y={74} w={26} />
    </>
  ),
  carousel: (
    <>
      <Box x={-8} y={20} w={28} h={48} r={5} fill={WELL} /><Box x={140} y={20} w={28} h={48} r={5} fill={WELL} />
      <Box x={28} y={16} w={104} h={56} r={5} />
      <Num x={38} y={39} size={18} fill={SEAL} anchor="start">2</Num>
      <Bar x={38} y={50} w={40} h={4} fill={INK} /><Bar x={38} y={60} w={72} />
      <Bar x={28} y={81.5} w={16} h={2} fill={RULE} /><Bar x={47} y={81.5} w={16} h={2} fill={SEAL} /><Bar x={66} y={81.5} w={16} h={2} fill={RULE} />
      <path d="M116 78.5l-4 4 4 4M126 78.5l4 4-4 4" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  comment: (
    <>
      <circle cx="29" cy="25" r="8" fill={SEAL} /><Bar x={43} y={18} w={26} h={4} fill={INK} /><Bar x={73} y={18.5} w={16} />
      <Bar x={43} y={29} w={92} /><Bar x={43} y={37} w={66} />
      <path d="M46 49V86" stroke={RULE} />
      <circle cx="62" cy="59" r="7" fill={SOFT} /><circle cx="62" cy="59" r="4" fill={PAPER} opacity="0.5" />
      <Bar x={75} y={53} w={22} h={4} fill={INK} /><Bar x={101} y={53.5} w={16} /><Bar x={75} y={64} w={58} />
      <Line x1={75} x2={138} y={79} />
    </>
  )
};
