import { INK, ON_SEAL, PAPER, RULE, SOFT } from "./artColors.js";

/* Pieces shared by the component drawings */

export function Bar({ x, y, w, h = 3, fill = SOFT }: { x: number; y: number; w: number; h?: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={Math.min(h / 2, 2)} fill={fill} />;
}

export function Box({ x, y, w, h, r = 4, fill = PAPER, stroke = RULE }: {
  x: number; y: number; w: number; h: number; r?: number; fill?: string; stroke?: string;
}) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} />;
}

export function Line({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return <line x1={x1} x2={x2} y1={y} y2={y} stroke={RULE} />;
}

export function Num({ x, y, size = 10, fill = INK, anchor = "end", children }: {
  x: number; y: number; size?: number; fill?: string; anchor?: "start" | "middle" | "end"; children: string;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} className="font-mono" fontSize={size} fontWeight="600" fill={fill}>
      {children}
    </text>
  );
}

export function Tick({ x, y, color = ON_SEAL }: { x: number; y: number; color?: string }) {
  return (
    <path d={`M${x - 3} ${y}L${x - 0.8} ${y + 2.4} ${x + 3.2} ${y - 2.4}`} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  );
}

export function Cursor({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y}l0 13 3.6-3.2 2.4 5.2 2.6-1.2-2.4-5 4.8-.4Z`} fill={INK} stroke={PAPER} strokeWidth="1.2" strokeLinejoin="round" />;
}

export const LIFT = { filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.18))" } as const;
