import type { ReactNode } from "react";
import { KouModal } from "@kou-ui/react";

const LINE = "var(--rule-strong)";

function AdminThumb() {
  return (
    <svg viewBox="0 0 220 124" className="block w-full" aria-hidden="true">
      <rect width="220" height="124" fill="var(--vp-bg)" />
      <rect width="46" height="124" fill="#16181d" />
      {[14, 28, 38, 48, 58].map((y, i) => (
        <rect key={y} x="9" y={y} width={i === 0 ? 22 : 28} height="4" rx="2" fill={i === 1 ? "#ffffff" : "#5b606b"} />
      ))}
      {[56, 110, 164].map((x) => (
        <rect key={x} x={x} y="12" width="46" height="30" rx="3" fill="none" stroke={LINE} />
      ))}
      <rect x="56" y="50" width="154" height="62" rx="3" fill="none" stroke={LINE} />
      {[22, 30, 26, 38, 34, 46, 42, 50].map((h, i) => (
        <rect key={i} x={66 + i * 17} y={106 - h} width="9" height={h} rx="1.5" fill={i % 2 ? "var(--h3)" : "var(--accent)"} />
      ))}
    </svg>
  );
}

function DispatchThumb() {
  return (
    <svg viewBox="0 0 220 124" className="block w-full" aria-hidden="true">
      <rect width="220" height="124" fill="var(--vp-bg)" />
      <rect width="34" height="124" fill="#16181d" />
      <path d="M62 20H198M62 44H198M62 20L108 44L152 20L198 44" fill="none" stroke={LINE} />
      {[62, 108, 152, 198].flatMap((x) =>
        [20, 44].map((y) => (
          <rect key={`${x}${y}`} x={x - 13} y={y - 7} width="26" height="14" rx="3" fill="var(--vp-bg)" stroke="var(--accent)" />
        ))
      )}
      {[
        [46, 68, 40], [94, 68, 34], [58, 82, 52], [118, 82, 46], [80, 96, 36], [124, 96, 58], [104, 110, 44], [156, 110, 40]
      ].map(([x, y, width], i) => (
        <rect key={i} x={x} y={y} width={width} height="9" rx="2" fill={i % 3 === 0 ? "var(--accent)" : "var(--h3)"} />
      ))}
      <path d="M116 62V122" stroke="var(--ink-1)" strokeWidth="1.5" />
    </svg>
  );
}

function Entry({ href, title, text, thumb }: { href: string; title: string; text: string; thumb?: ReactNode }) {
  return (
    <a href={href} className="kou-card block overflow-hidden hover:bg-[var(--vp-hover)]">
      {thumb ? <div style={{ borderBottom: "1px solid var(--rule)" }}>{thumb}</div> : null}
      <span className="block p-4">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block pt-0.5" style={{ color: "var(--ink-2)" }}>{text}</span>
      </span>
    </a>
  );
}

export function ShowcaseDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <KouModal open={open} onClose={onClose} title="查看效果">
      <h3 className="pb-2.5 font-semibold">看系统</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Entry href="./admin/" title="通用后台" text="仪表盘、表单、列表等常见页面" thumb={<AdminThumb />} />
        <Entry href="./dispatch/" title="产线调度台" text="拖动排产、模拟故障、回放" thumb={<DispatchThumb />} />
      </div>
      <h3 className="pt-6 pb-2.5 font-semibold">看组件</h3>
      <Entry href="./gallery/" title="组件展示" text="所有组件和图表，可以直接操作" />
    </KouModal>
  );
}
