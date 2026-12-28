import { useState, type ReactNode } from "react";
import { KouButton } from "./primitives.js";
import { useKouLocale } from "./locale-context.js";

export interface KouCardProps {
  id?: string;
  title?: ReactNode;
  /** Shown at the right end of the title bar */
  extra?: ReactNode;
  footer?: ReactNode;
  /** "section" sits directly on the page under a single rule; "boxed" has its own frame */
  variant?: "section" | "boxed";
  /** Set to false when the content should touch the edges of a boxed card */
  padded?: boolean;
  className?: string;
  children?: ReactNode;
}

export function KouCard({
  id,
  title,
  extra,
  footer,
  variant = "section",
  padded = true,
  className = "",
  children
}: KouCardProps) {
  const boxed = variant === "boxed";
  const heading = title || extra;
  const space = boxed ? (padded ? "p-5" : "") : heading ? "" : "pt-4";
  return (
    <section id={id} className={`${boxed ? "kou-card" : "kou-section"} min-w-0 flex flex-col ${className}`.trim()}>
      {heading ? (
        <header
          className={`flex flex-wrap items-center justify-between gap-3 ${boxed ? "px-5 py-3 min-h-[52px]" : "py-3 min-h-[54px]"}`}
          style={boxed ? { borderBottom: "1px solid var(--rule)" } : undefined}
        >
          <h2 className="text-[13px] font-semibold">{title}</h2>
          {extra}
        </header>
      ) : null}
      <div className={`flex-1 min-w-0 ${space}`.trim()}>{children}</div>
      {footer ? (
        <footer
          className={`text-xs ${boxed ? "px-5 py-3" : "pt-3"}`}
          style={boxed ? { borderTop: "1px solid var(--rule)" } : undefined}
        >
          {footer}
        </footer>
      ) : null}
    </section>
  );
}

export interface KouAvatarProps {
  /** The first character is shown when there is no image */
  name: string;
  src?: string;
  size?: number;
}

export function KouAvatar({ name, src, size = 32 }: KouAvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="shrink-0 rounded-full inline-flex items-center justify-center font-semibold"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(12, Math.round(size * 0.42)),
        backgroundColor: "var(--accent-soft)",
        color: "var(--accent-ink)"
      }}
    >
      {name.slice(0, 1)}
    </span>
  );
}

export interface KouAlertProps {
  tone?: "info" | "error";
  title: string;
  children?: ReactNode;
  onClose?: () => void;
}

export function KouAlert({ tone = "info", title, children, onClose }: KouAlertProps) {
  const { t } = useKouLocale();
  const color = tone === "error" ? "var(--mark-alert)" : "var(--accent)";
  return (
    <div
      role={tone === "error" ? "alert" : "note"}
      className="px-4 py-3 flex items-start gap-3 text-[13px]"
      style={{
        color: "var(--ink-1)",
        backgroundColor: tone === "error" ? "var(--vp-bg)" : "var(--accent-soft)",
        border: `1px solid ${color}`,
        borderRadius: "var(--ctrl-radius)"
      }}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 w-4 h-4 shrink-0 rounded-full flex items-center justify-center text-xs font-bold leading-none"
        style={{
          backgroundColor: color,
          color: tone === "error" ? "var(--vp-bg)" : "var(--accent-fg)"
        }}
      >
        {tone === "error" ? "!" : "i"}
      </span>
      <div className="flex-1 min-w-0">
        <div className="font-medium">{title}</div>
        {children ? <div style={{ color: "var(--ink-2)" }}>{children}</div> : null}
      </div>
      {onClose ? (
        <button type="button" aria-label={t("close")} onClick={onClose} className="kou-hit px-1 cursor-pointer">
          ×
        </button>
      ) : null}
    </div>
  );
}

export interface KouProgressProps {
  /** Percentage in [0, 100] */
  value: number;
  label: string;
  showValue?: boolean;
}

export function KouProgress({ value, label, showValue = true }: KouProgressProps) {
  const percent = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full flex items-center gap-3 text-[13px]">
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="flex-1 h-2 rounded-full overflow-hidden"
        style={{ backgroundColor: "var(--h1)" }}
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${percent}%`, backgroundColor: "var(--accent)" }}
        />
      </div>
      {showValue ? <span className="w-10 text-right kou-tabular">{percent}%</span> : null}
    </div>
  );
}

export interface KouDescriptionItem {
  label: string;
  value: ReactNode;
}

export interface KouDescriptionsProps {
  items: readonly KouDescriptionItem[];
  columns?: 1 | 2 | 3;
}

const DESCRIPTION_COLUMNS = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
} as const;

export function KouDescriptions({ items, columns = 3 }: KouDescriptionsProps) {
  return (
    <dl className={`grid gap-x-8 gap-y-4 text-[13px] ${DESCRIPTION_COLUMNS[columns]}`}>
      {items.map((item) => (
        <div key={item.label} className="flex gap-3 min-w-0">
          <dt className="shrink-0 min-w-[5em]" style={{ color: "var(--ink-2)" }}>
            {item.label}
          </dt>
          <dd className="min-w-0 kou-tabular">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface KouTimelineItem {
  title: ReactNode;
  time?: string;
  text?: ReactNode;
}

export function KouTimeline({ items }: { items: readonly KouTimelineItem[] }) {
  return (
    <ol className="list-none text-[13px]">
      {items.map((item, idx) => (
        <li key={idx} className="relative flex gap-3 pb-5">
          {idx < items.length - 1 ? (
            <span
              className="absolute left-[4px] top-4 bottom-0 w-px"
              style={{ backgroundColor: "var(--rule-strong)" }}
            />
          ) : null}
          <span
            className="mt-[5px] w-[9px] h-[9px] shrink-0 rounded-full"
            style={{ backgroundColor: idx === 0 ? "var(--accent)" : "var(--rule-strong)" }}
          />
          <div className="flex-1 min-w-0">
            <div>{item.title}</div>
            {item.text ? <div style={{ color: "var(--ink-2)" }}>{item.text}</div> : null}
            {item.time ? (
              <div className="text-xs kou-tabular" style={{ color: "var(--ink-3)" }}>
                {item.time}
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface KouResultProps {
  /** "success" and "error" draw an icon; pass a short text such as "404" to show it instead */
  status: "success" | "error" | (string & {});
  title: string;
  text?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

export function KouResult({ status, title, text, actions, children }: KouResultProps) {
  const icon = status === "success" || status === "error";
  return (
    <div className="py-12 px-4 flex flex-col items-center text-center">
      {icon ? (
        <span
          aria-hidden="true"
          className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{
            backgroundColor: status === "success" ? "var(--accent)" : "var(--mark-alert)",
            color: status === "success" ? "var(--accent-fg)" : "var(--vp-bg)"
          }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d={status === "success" ? "M5 12.5l4.5 4.5L19 7.5" : "M7 7l10 10M17 7L7 17"} />
          </svg>
        </span>
      ) : (
        <span
          className="text-[96px] font-semibold leading-none tracking-tight kou-tabular"
          style={{ color: "var(--accent)" }}
        >
          {status}
        </span>
      )}
      <h2 className="mt-6 text-2xl font-semibold">{title}</h2>
      {text ? (
        <p className="mt-2 max-w-lg text-sm" style={{ color: "var(--ink-2)" }}>
          {text}
        </p>
      ) : null}
      {actions ? <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div> : null}
      {children ? <div className="mt-8 w-full max-w-3xl text-left">{children}</div> : null}
    </div>
  );
}

export interface KouCollapseItem {
  id: string;
  title: string;
  content: ReactNode;
}

export interface KouCollapseProps {
  items: readonly KouCollapseItem[];
  defaultOpenId?: string;
}

export function KouCollapse({ items, defaultOpenId }: KouCollapseProps) {
  const [openId, setOpenId] = useState(defaultOpenId);
  return (
    <div className="text-[13px]" style={{ borderTop: "1px solid var(--rule)" }}>
      {items.map((item) => {
        const open = item.id === openId;
        return (
          <div key={item.id} style={{ borderBottom: "1px solid var(--rule)" }}>
            <KouButton
              variant="ghost"
              aria-expanded={open}
              onClick={() => setOpenId(open ? undefined : item.id)}
              className="w-full !justify-between !px-1 !py-3 flex-row-reverse !text-[var(--ink-1)]"
              icon={<span aria-hidden="true">{open ? "−" : "+"}</span>}
            >
              {item.title}
            </KouButton>
            {open ? (
              <div className="px-1 pb-4" style={{ color: "var(--ink-2)" }}>
                {item.content}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
