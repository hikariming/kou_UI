import type { ReactNode } from "react";
import { KouButton } from "./primitives.js";

/**
 * kou_UI logo: an octagonal seal with a clasp inside.
 */
export function KouBrandMark({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M5.2 1.8H12.8L16.2 5.2V12.8L12.8 16.2H5.2L1.8 12.8V5.2L5.2 1.8Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      <path
        d="M6.2 6.2H11.8V9H6.2V11.8H11.8"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface KouHeaderAction {
  label: string;
  shortcut?: string;
  icon?: ReactNode;
  onClick: () => void;
}

export interface KouViewportHeaderProps {
  category?: string;
  title: string;
  meta?: string;
  secondaryActions?: readonly KouHeaderAction[];
  /** The page's single primary action */
  primaryAction?: KouHeaderAction;
  /** Any other controls, shown before the buttons */
  actions?: ReactNode;
}

export function KouViewportHeader({
  category,
  title,
  meta,
  secondaryActions = [],
  primaryAction,
  actions
}: KouViewportHeaderProps) {
  return (
    <header
      className="kou-sheet-header px-4 sm:px-8 py-2.5 min-h-[56px] flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
    >
      <div className="flex items-center gap-2 text-xs min-w-0">
        {category ? (
          <>
            <span style={{ color: "var(--ink-2)" }}>{category}</span>
            <span style={{ color: "var(--ink-3)" }}>/</span>
          </>
        ) : null}
        <span className="font-semibold truncate">{title}</span>
        {meta ? (
          <span className="font-mono truncate hidden sm:inline" style={{ color: "var(--ink-3)" }}>
            · {meta}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {actions}
        {secondaryActions.map((act) => (
          <KouButton
            key={act.label}
            variant="secondary"
            icon={act.icon}
            shortcut={act.shortcut}
            onClick={act.onClick}
          >
            {act.label}
          </KouButton>
        ))}
        {primaryAction ? (
          <KouButton
            variant="primary"
            icon={primaryAction.icon}
            shortcut={primaryAction.shortcut}
            onClick={primaryAction.onClick}
          >
            {primaryAction.label}
          </KouButton>
        ) : null}
      </div>
    </header>
  );
}

export interface KouSpecItem {
  label: string;
  value: string;
  note?: string;
}

export interface KouFocalMetricProps {
  caption: string;
  value: string | number;
  verdict: string;
  verdictTone?: "alert" | "neutral";
  summary: ReactNode;
  specs: readonly KouSpecItem[];
}

/**
 * Replaces monotonous 4-equal-KPI card grids with an asymmetric 56px primary focal anchor
 * paired with a precision instrument calibration ledger on the right.
 */
export function KouFocalMetric({
  caption,
  value,
  verdict,
  verdictTone = "alert",
  summary,
  specs
}: KouFocalMetricProps) {
  return (
    <section
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-7"
      style={{ borderBottom: "1px solid var(--rule)" }}
    >
      <div className="lg:col-span-7 space-y-3">
        <div className="text-xs font-medium" style={{ color: "var(--ink-2)" }}>
          {caption}
        </div>
        <div className="flex flex-wrap items-baseline gap-4">
          <span
            className="font-semibold kou-tabular leading-none"
            style={{ fontSize: "56px", letterSpacing: "-0.045em" }}
          >
            {value}
          </span>
          <span
            className="text-sm font-medium"
            style={{
              color: verdictTone === "alert" ? "var(--mark-alert)" : "var(--ink-2)"
            }}
          >
            {verdict}
          </span>
        </div>
        <div className="text-xs sm:text-sm leading-relaxed max-w-xl" style={{ color: "var(--ink-2)" }}>
          {summary}
        </div>
      </div>

      <div
        className="lg:col-span-5 text-xs"
        style={{
          borderTop: "1px solid var(--rule)",
          borderBottom: "1px solid var(--rule)"
        }}
      >
        {specs.map((item, idx) => (
          <div
            key={item.label}
            className="py-2.5 flex items-center justify-between gap-3"
            style={{
              borderBottom: idx < specs.length - 1 ? "1px solid var(--rule)" : "none"
            }}
          >
            <span style={{ color: "var(--ink-2)" }}>{item.label}</span>
            <span className="font-semibold kou-tabular text-right">
              {item.value}{" "}
              {item.note ? (
                <span className="font-normal" style={{ color: "var(--ink-3)" }}>
                  （{item.note}）
                </span>
              ) : null}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
