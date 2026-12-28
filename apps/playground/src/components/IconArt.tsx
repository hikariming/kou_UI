import type { ReactNode } from "react";
import { approval, robotArm, vault, type KouIconData } from "@kou-ui/tokens/icons";
import { INK, RULE, SEAL, WELL } from "./artColors.js";

const GRID = Array.from({ length: 25 }, (_, i) => i);

function Glyph({ icon, line = INK, seal = SEAL }: { icon: KouIconData; line?: string; seal?: string }) {
  return (
    <>
      <path d={icon.line} fill="none" stroke={line} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d={icon.seal} fill={seal} />
    </>
  );
}

function Grid() {
  return (
    <g stroke={RULE} strokeWidth="0.06">
      {GRID.map((at) => (
        <path key={at} d={`M${at} 0V24M0 ${at}H24`} strokeWidth={at % 4 === 0 ? 0.12 : 0.05} />
      ))}
    </g>
  );
}

function Sheet({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="-3 -3 30 30" aria-hidden="true" className="block w-full" style={{ background: WELL, borderRadius: "var(--panel-radius)" }}>
      {children}
    </svg>
  );
}

/** One icon, large, on its 24 × 24 grid */
export function IconConstruction({ icon }: { icon: KouIconData }) {
  return (
    <Sheet>
      <Grid />
      <Glyph icon={icon} />
    </Sheet>
  );
}

/** The corners the second rule points at */
const VAULT_CORNERS = [[4.5, 4.5], [19.5, 4.5], [4.5, 17.5], [19.5, 17.5]] as const;

const RULES: readonly { title: string; text: string; art: ReactNode }[] = [
  {
    title: "同一张格子",
    text: "24 × 24 的格子，线宽 1.5",
    art: <><Grid /><Glyph icon={robotArm} /></>
  },
  {
    title: "切角",
    text: "外框切掉四个角，和 logo 一样",
    art: (
      <>
        <Glyph icon={vault} line={RULE} seal={RULE} />
        {VAULT_CORNERS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill="none" stroke={SEAL} strokeWidth="0.4" />)}
        <path d="M3.5 5.5l2-2M18.5 3.5l2 2M3.5 16.5l2 2M18.5 18.5l2-2" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      </>
    )
  },
  {
    title: "一方印",
    text: "只有一处实心，落在最要紧的地方",
    art: <Glyph icon={approval} line={RULE} />
  }
];

export function IconRules() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
      {RULES.map((rule) => (
        <div key={rule.title} className="text-[13px] leading-relaxed">
          <Sheet>{rule.art}</Sheet>
          <p className="mt-3 text-sm font-semibold">{rule.title}</p>
          <p style={{ color: "var(--ink-2)" }}>{rule.text}</p>
        </div>
      ))}
    </div>
  );
}
