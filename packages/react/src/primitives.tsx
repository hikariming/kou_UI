import { type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";

export interface KouKbdProps {
  children: ReactNode;
  tone?: "viewport" | "sidebar" | "onPrimary";
}

export function KouKbd({ children, tone = "viewport" }: KouKbdProps) {
  const style =
    tone === "sidebar"
      ? { border: "1px solid var(--sh-line)", color: "var(--sh-subtle)" }
      : tone === "onPrimary"
        ? { opacity: 0.82 }
        : { border: "1px solid var(--rule-strong)", color: "var(--ink-3)" };

  return (
    <kbd
      className="font-mono text-xs px-1.5 py-0.5 leading-none inline-flex items-center"
      style={{ borderRadius: "var(--chip-radius)", ...style }}
    >
      {children}
    </kbd>
  );
}

export type KouButtonVariant = "primary" | "secondary" | "ghost" | "link";

export interface KouButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Use at most one primary button per page.
   * Secondary actions use hairline ink borders ("secondary") or subtle hover ("ghost").
   */
  variant?: KouButtonVariant;
  size?: "sm" | "md";
  icon?: ReactNode;
  shortcut?: string;
  /** Shows a spinner and ignores clicks. The width stays the same. */
  loading?: boolean;
}

export function KouButton({
  variant = "secondary",
  size = "md",
  icon,
  shortcut,
  loading = false,
  disabled,
  className = "",
  children,
  ...rest
}: KouButtonProps) {
  const sizeClass = size === "sm" ? "is-small px-2.5 py-1 text-xs" : "px-4 py-1.5 text-[13px] leading-5";

  if (variant === "link") {
    return (
      <button
        type="button"
        className={`kou-hit inline-flex items-center gap-1.5 text-[13px] font-medium underline underline-offset-4 cursor-pointer disabled:opacity-45 ${className}`.trim()}
        style={{ color: "var(--ink-1)" }}
        disabled={disabled || loading}
        {...rest}
      >
        {icon}
        <span>{children}</span>
      </button>
    );
  }

  const variantClass =
    variant === "primary"
      ? "kou-btn-primary"
      : variant === "ghost"
        ? "kou-btn-ghost"
        : "kou-btn-secondary";

  return (
    <button
      type="button"
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={`kou-btn ${variantClass} ${sizeClass} relative font-medium whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed ${loading ? "is-loading" : "disabled:opacity-45"} ${className}`.trim()}
      {...rest}
    >
      {loading ? <span aria-hidden="true" className="kou-spinner" /> : null}
      {icon}
      <span>{children}</span>
      {shortcut ? <span className="opacity-60 ml-0.5 text-xs">{shortcut}</span> : null}
    </button>
  );
}

export interface KouChipProps {
  children: ReactNode;
  /** Optional red dot, for exceptions only */
  alertDot?: boolean;
  mono?: boolean;
  className?: string;
}

export function KouChip({
  children,
  alertDot = false,
  mono = false,
  className = ""
}: KouChipProps) {
  return (
    <span
      className={`kou-chip px-2 py-0.5 text-xs inline-flex items-center gap-1.5 ${mono ? "font-mono kou-tabular" : ""} ${className}`.trim()}
    >
      {alertDot ? (
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: "var(--mark-alert)" }}
        />
      ) : null}
      {children}
    </span>
  );
}

export interface KouProgressRingProps {
  /** Percentage in [0, 100] */
  value: number;
  size?: number;
  strokeWidth?: number;
  /** Below threshold renders alert seal stroke instead of primary ink */
  alertThreshold?: number;
  tone?: "viewport" | "sidebar";
}

export function KouProgressRing({
  value,
  size = 15,
  strokeWidth = 1.8,
  alertThreshold = 35,
  tone = "viewport"
}: KouProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  const trackStroke = tone === "sidebar" ? "var(--sh-line)" : "var(--rule-strong)";
  const valueStroke =
    tone === "sidebar"
      ? "var(--sh-fg)"
      : clamped < alertThreshold
        ? "var(--mark-alert)"
        : "var(--ink-1)";

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0 -rotate-90"
      aria-label={`${clamped}%`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        style={{ stroke: trackStroke }}
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        style={{ stroke: valueStroke }}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference.toFixed(2)}
        strokeDashoffset={offset.toFixed(2)}
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface KouSegmentOption<T extends string> {
  value: T;
  label: string;
}

export interface KouSegmentedProps<T extends string> {
  options: readonly KouSegmentOption<T>[];
  value: T;
  onChange: (next: T) => void;
}

export function KouSegmented<T extends string>({
  options,
  value,
  onChange
}: KouSegmentedProps<T>) {
  return (
    <div
      className="kou-segment inline-flex overflow-hidden p-0.5 gap-0.5"
      style={{
        border: "1px solid var(--rule-strong)",
        borderRadius: "var(--ctrl-radius)",
        backgroundColor: "var(--vp-well)"
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-3 py-1 text-[13px] cursor-pointer transition-colors ${active ? "font-semibold" : "font-normal"}`}
            style={{
              borderRadius: "var(--chip-radius)",
              backgroundColor: active ? "var(--vp-bg)" : "transparent",
              color: active ? "var(--ink-1)" : "var(--ink-2)",
              boxShadow: active ? "0 1px 2px rgba(0,0,0,0.08)" : "none"
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export interface KouInputProps extends InputHTMLAttributes<HTMLInputElement> {
  leadingIcon?: ReactNode;
  trailingSlot?: ReactNode;
}

export function KouInput({
  leadingIcon,
  trailingSlot,
  className = "",
  ...rest
}: KouInputProps) {
  return (
    <div
      className={`kou-input kou-control px-3 flex items-center gap-2 text-[13px] leading-5 ${className}`.trim()}
    >
      {leadingIcon ? (
        <span className="shrink-0" style={{ color: "var(--ink-3)" }}>
          {leadingIcon}
        </span>
      ) : null}
      <input
        className="flex-1 min-w-0 bg-transparent outline-none text-[13px]"
        style={{ color: "var(--ink-1)" }}
        {...rest}
      />
      {trailingSlot}
    </div>
  );
}
