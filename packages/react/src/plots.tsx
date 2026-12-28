import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useKouLocale } from "./locale-context.js";

/** Series colours in a fixed order; a sixth series should be merged into "其他". */
const SERIES = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--s5)"] as const;
const FEW_SHADES = ["var(--h5)", "var(--h3)", "var(--h2)"] as const;
const SHADES = ["var(--h5)", "var(--h4)", "var(--h3)", "var(--h2)", "var(--rule-strong)"] as const;

/**
 * "shades" steps through the theme colour; use it for ordered groups and comparisons.
 * "series" uses distinct hues; use it for unrelated groups.
 */
export type KouPlotPalette = "shades" | "series";

function colorsFor(palette: KouPlotPalette, count: number): readonly string[] {
  if (palette === "series") return SERIES;
  return count <= FEW_SHADES.length ? FEW_SHADES : SHADES;
}


function useWidth(initial: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.max(120, Math.round(entry.contentRect.width)))
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

/** Round axis values that cover max, for example 0, 200, 400, 600. */
function niceTicks(max: number, count = 4): number[] {
  if (max <= 0) return [0, 1];
  const rough = max / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? rough;
  const steps = Math.ceil(max / step - 1e-9);
  return Array.from({ length: steps + 1 }, (_, i) => Number((i * step).toPrecision(12)));
}

interface Point {
  x: number;
  y: number;
}

/**
 * Smooth line through every point. The slopes are limited (Fritsch–Carlson),
 * so the line never rises above or dips below the data.
 */
function smoothPath(points: readonly Point[]): string {
  if (points.length === 0) return "";
  const slopes = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x || 1));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i] ?? 0;
    const after = slopes[i] ?? before;
    if (before * after <= 0) return 0;
    return (2 * before * after) / (before + after);
  });
  return points
    .map((p, i) => {
      if (i === 0) return `M${p.x} ${p.y}`;
      const prev = points[i - 1];
      const third = (p.x - prev.x) / 3;
      return `C${prev.x + third} ${prev.y + tangents[i - 1] * third} ${p.x - third} ${p.y - tangents[i] * third} ${p.x} ${p.y}`;
    })
    .join(" ");
}

const LINE_DASH = "4 4";

/** Follows the pointer smoothly and stays inside the chart. */
function Tooltip({ x, width, children }: { x: number; width: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(140);
  useEffect(() => {
    if (ref.current) setOwn(ref.current.offsetWidth);
  }, [x]);
  const left = x + 14 + own > width ? x - 14 - own : x + 14;
  return (
    <div
      ref={ref}
      className="kou-popover kou-tooltip absolute top-1 left-0 z-10 px-3 py-2.5 text-xs whitespace-nowrap pointer-events-none"
      style={{ transform: `translateX(${Math.max(0, left)}px)` }}
    >
      {children}
    </div>
  );
}

function Mark({ color, line, dashed }: { color: string; line: boolean; dashed?: boolean }) {
  return line ? (
    <svg width="14" height="8" aria-hidden="true" className="shrink-0">
      <line x1="1" x2="13" y1="4" y2="4" stroke={color} strokeWidth="2" strokeLinecap="round" strokeDasharray={dashed ? "2.5 3.5" : undefined} />
    </svg>
  ) : (
    <span className="w-2 h-2 shrink-0" style={{ backgroundColor: color, borderRadius: 2 }} />
  );
}

function LegendRow({
  series,
  colors,
  line = false
}: {
  series: readonly KouPlotSeries[];
  colors: readonly string[];
  line?: boolean;
}) {
  if (series.length < 2) return null;
  return (
    <div className="pb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs" style={{ color: "var(--ink-2)" }}>
      {series.map((item, idx) => (
        <span key={item.name} className="inline-flex items-center gap-1.5">
          <Mark color={colors[idx]} line={line} dashed={item.dashed} />
          {item.name}
        </span>
      ))}
    </div>
  );
}

export interface KouPlotSeries {
  name: string;
  values: readonly number[];
  /** Line charts only: for plans, targets and forecasts */
  dashed?: boolean;
}

export interface KouPlotProps {
  /** Describes the chart to screen readers */
  title: string;
  labels: readonly string[];
  /** At most five series */
  series: readonly KouPlotSeries[];
  height?: number;
  palette?: KouPlotPalette;
  format?: (value: number) => string;
}

const TOP = 10;
const BOTTOM = 28;

interface PlotFrameProps extends KouPlotProps {
  max: number;
  /** Bars need half a slot of room at both ends */
  banded: boolean;
  draw: (geometry: {
    toX: (idx: number) => number;
    toY: (value: number) => number;
    slot: number;
    hover: number | null;
    left: number;
  }) => ReactNode;
}

function PlotFrame({
  title,
  labels,
  series,
  height = 280,
  format: customFormat,
  palette = "shades",
  max,
  banded,
  draw
}: PlotFrameProps) {
  const { formatNumber } = useKouLocale();
  const format = customFormat ?? formatNumber;
  const { ref, width } = useWidth(600);
  const [hover, setHover] = useState<number | null>(null);
  const colors = colorsFor(palette, series.length);
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1];
  const left = 14 + Math.max(...ticks.map((tick) => format(tick).length)) * 7.4;
  const innerWidth = width - left - (banded ? 0 : 12);
  const slot = innerWidth / Math.max(1, banded ? labels.length : labels.length - 1);
  const toX = (idx: number) => left + slot * (banded ? idx + 0.5 : idx);
  const toY = (value: number) => TOP + (1 - value / top) * (height - TOP - BOTTOM);
  const labelWidth = Math.max(56, ...labels.map((label) => label.length * 12 + 20));
  const every = Math.max(1, Math.ceil(labels.length / Math.max(2, Math.floor(innerWidth / labelWidth))));

  return (
    <div>
      <LegendRow series={series} colors={colors} line={!banded} />
      <div
        ref={ref}
        role="img"
        aria-label={title}
        className="relative w-full"
        onPointerLeave={() => setHover(null)}
        onPointerMove={(e) => {
          const x = e.clientX - e.currentTarget.getBoundingClientRect().left - left;
          const idx = banded ? Math.floor(x / slot) : Math.round(x / slot);
          setHover(idx >= 0 && idx < labels.length ? idx : null);
        }}
      >
        <svg width={width} height={height} className="block">
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={left}
                x2={width}
                y1={Math.round(toY(tick)) + 0.5}
                y2={Math.round(toY(tick)) + 0.5}
                stroke={tick === 0 ? "var(--rule-strong)" : "var(--rule)"}
              />
              <text
                x={left - 10}
                y={toY(tick) + 4}
                textAnchor="end"
                className="kou-tabular"
                style={{ fill: "var(--ink-3)", fontSize: 12 }}
              >
                {format(tick)}
              </text>
            </g>
          ))}
          {labels.map((label, idx) =>
            idx % every === 0 ? (
              <text
                key={idx}
                x={toX(idx)}
                y={height - 6}
                textAnchor={banded ? "middle" : idx === 0 ? "start" : idx === labels.length - 1 ? "end" : "middle"}
                style={{ fill: "var(--ink-3)", fontSize: 12 }}
              >
                {label}
              </text>
            ) : null
          )}
          {draw({ toX, toY, slot, hover, left })}
        </svg>
        {hover !== null ? (
          <Tooltip x={toX(hover)} width={width}>
            <div className="pb-1.5" style={{ color: "var(--ink-3)" }}>{labels[hover]}</div>
            {series.map((item, idx) => (
              <div key={item.name} className="py-0.5 flex items-center gap-2">
                <Mark color={colors[idx]} line={!banded} dashed={item.dashed} />
                <span style={{ color: "var(--ink-2)" }}>{item.name}</span>
                <span className="ml-auto pl-4 font-semibold kou-tabular">
                  {format(item.values[hover])}
                </span>
              </div>
            ))}
          </Tooltip>
        ) : null}
      </div>
    </div>
  );
}

export function KouLineChart({ area = false, ...props }: KouPlotProps & { area?: boolean }) {
  const { series, height = 280, palette = "shades" } = props;
  const colors = colorsFor(palette, series.length);
  const id = useId();
  return (
    <PlotFrame
      {...props}
      banded={false}
      max={Math.max(...series.flatMap((item) => item.values))}
      draw={({ toX, toY, hover }) => (
        <>
          <defs>
            <clipPath id={`${id}clip`}>
              <rect className="kou-reveal" x="0" y="0" width="100%" height={height} />
            </clipPath>
            {area
              ? series.map((item, idx) => (
                  <linearGradient key={item.name} id={`${id}fill${idx}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={colors[idx]} stopOpacity="0.2" />
                    <stop offset="1" stopColor={colors[idx]} stopOpacity="0.01" />
                  </linearGradient>
                ))
              : null}
          </defs>
          {hover !== null ? (
            <line x1={toX(hover)} x2={toX(hover)} y1={TOP} y2={height - BOTTOM} stroke="var(--ink-3)" strokeDasharray="2 3" />
          ) : null}
          <g clipPath={`url(#${id}clip)`}>
            {/* Reversed, so the first series is drawn on top */}
            {series.map((item, idx) => {
              const points = item.values.map((value, i) => ({ x: toX(i), y: toY(value) }));
              const last = points[points.length - 1];
              const path = smoothPath(points);
              const dot = hover === null ? (item.dashed ? undefined : last) : points[hover];
              return (
                <g key={item.name}>
                  {area && last && !item.dashed ? (
                    <path d={`${path} L${last.x} ${toY(0)} L${points[0].x} ${toY(0)} Z`} fill={`url(#${id}fill${idx})`} />
                  ) : null}
                  <path d={path} fill="none" stroke={colors[idx]} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={item.dashed ? LINE_DASH : undefined} />
                  {dot ? <circle cx={dot.x} cy={dot.y} r={4.5} fill={colors[idx]} stroke="var(--vp-bg)" strokeWidth={2} /> : null}
                </g>
              );
            }).reverse()}
          </g>
        </>
      )}
    />
  );
}

export function KouBarChart({ stacked = false, ...props }: KouPlotProps & { stacked?: boolean }) {
  const { series, labels, palette = "shades" } = props;
  const colors = colorsFor(palette, series.length);
  const totals = labels.map((_, i) => series.reduce((sum, item) => sum + item.values[i], 0));
  const max = stacked ? Math.max(...totals) : Math.max(...series.flatMap((item) => item.values));
  return (
    <PlotFrame
      {...props}
      banded
      max={max}
      draw={({ toX, toY, slot, hover, left }) => {
        const lanes = stacked ? 1 : series.length;
        const barWidth = Math.max(2, Math.min(28, (slot * 0.62) / lanes - 2));
        const groupWidth = lanes * barWidth + (lanes - 1) * 2;
        const bars = labels.map((label, i) => {
          let base = 0;
          return (
            <g key={label} className="kou-grow" style={{ animationDelay: `${Math.min(i * 18, 260)}ms` }}>
              {series.map((item, idx) => {
                const value = item.values[i];
                const bottom = toY(base);
                const barTop = toY(base + value);
                base += stacked ? value : 0;
                const isTop = !stacked || idx === series.length - 1;
                const gap = stacked && idx > 0 ? 2 : 0;
                const h = Math.max(0, bottom - barTop - gap);
                const r = isTop ? Math.min(4, barWidth / 2, h) : 0;
                const x = toX(i) - groupWidth / 2 + (stacked ? 0 : idx * (barWidth + 2));
                return (
                  <path
                    key={item.name}
                    fill={colors[idx]}
                    d={`M${x} ${barTop + h}V${barTop + r}q0 ${-r} ${r} ${-r}h${barWidth - 2 * r}q${r} 0 ${r} ${r}V${barTop + h}Z`}
                  />
                );
              })}
            </g>
          );
        });
        return (
          <>
            {hover !== null ? <rect x={left + slot * hover} y={TOP} width={slot} height={toY(0) - TOP} rx={4} fill="var(--vp-well)" /> : null}
            {bars}
          </>
        );
      }}
    />
  );
}

export interface KouShare {
  label: string;
  value: number;
}

export interface KouDonutChartProps {
  title: string;
  /** At most five parts */
  data: readonly KouShare[];
  centerLabel?: string;
  palette?: KouPlotPalette;
  format?: (value: number) => string;
}

export function KouDonutChart({ title, data, centerLabel, palette = "shades", format: customFormat }: KouDonutChartProps) {
  const { t, formatNumber } = useKouLocale();
  const format = customFormat ?? formatNumber;
  const [active, setActive] = useState<number | null>(null);
  const colors = colorsFor(palette, data.length);
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const radius = 68;
  const length = 2 * Math.PI * radius;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
      <div className="relative w-[176px] h-[176px] shrink-0" role="img" aria-label={title}>
        <svg width="176" height="176" viewBox="0 0 176 176">
          <g transform="rotate(-90 88 88)" fill="none" strokeWidth="22">
            {data.map((item, idx) => {
              const arc = (item.value / total) * length;
              const start = offset;
              offset += arc;
              return (
                <circle
                  key={item.label}
                  cx="88"
                  cy="88"
                  r={radius}
                  stroke={colors[idx]}
                  strokeDasharray={`${Math.max(0, arc - 2)} ${length}`}
                  strokeDashoffset={-start}
                  opacity={active === null || active === idx ? 1 : 0.4}
                  onPointerEnter={() => setActive(idx)}
                  onPointerLeave={() => setActive(null)}
                />
              );
            })}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs" style={{ color: "var(--ink-2)" }}>
            {active === null ? (centerLabel ?? t("total")) : data[active].label}
          </span>
          <span className="text-xl font-semibold kou-tabular">
            {format(active === null ? total : data[active].value)}
          </span>
        </div>
      </div>
      <ul className="flex-1 min-w-[180px] list-none space-y-2.5 text-[13px]">
        {data.map((item, idx) => (
          <li
            key={item.label}
            className="flex items-center gap-2"
            onPointerEnter={() => setActive(idx)}
            onPointerLeave={() => setActive(null)}
          >
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors[idx] }} />
            <span className="flex-1 truncate">{item.label}</span>
            <span className="kou-tabular" style={{ color: "var(--ink-2)" }}>
              {((item.value / total) * 100).toFixed(1)}%
            </span>
            <span className="w-16 text-right kou-tabular">{format(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface KouSparklineProps {
  title: string;
  values: readonly number[];
  type?: "area" | "bar";
  height?: number;
}

/** Tiny chart without axes, for use inside cards and tables. */
export function KouSparkline({ title, values, type = "area", height = 48 }: KouSparklineProps) {
  const { ref, width } = useWidth(200);
  const max = Math.max(1, ...values);
  const y = (value: number) => height - 2 - (value / max) * (height - 6);
  const slot = width / Math.max(1, values.length);
  const points = values.map((value, i) => ({
    x: (i / Math.max(1, values.length - 1)) * width,
    y: y(value)
  }));
  const path = smoothPath(points);
  return (
    <div ref={ref} role="img" aria-label={title} className="w-full overflow-hidden">
      <svg width={width} height={height} className="block">
        {type === "bar" ? (
          values.map((value, i) => (
            <rect
              key={i}
              x={i * slot + 1}
              y={y(value)}
              width={Math.max(1, slot * 0.66)}
              height={height - y(value)}
              rx={1.5}
              fill="var(--accent)"
            />
          ))
        ) : (
          <>
            <path d={`${path} L${width} ${height} L0 ${height} Z`} fill="var(--accent)" opacity={0.18} />
            <path d={path} fill="none" stroke="var(--accent)" strokeWidth={2} />
          </>
        )}
      </svg>
    </div>
  );
}

export interface KouGaugeProps {
  label: string;
  /** Percentage in [0, 100] */
  value: number;
  size?: number;
}

export function KouGauge({ label, value, size = 180 }: KouGaugeProps) {
  const percent = Math.max(0, Math.min(100, value));
  const arc = "M22 100A78 78 0 0 1 178 100";
  const length = Math.PI * 78;
  return (
    <div
      role="img"
      aria-label={`${label} ${percent}%`}
      className="relative mx-auto"
      style={{ width: size, maxWidth: "100%" }}
    >
      <svg viewBox="0 0 200 112" className="block w-full" fill="none" strokeWidth="14" strokeLinecap="round">
        <path d={arc} stroke="var(--h1)" />
        {percent > 0 ? (
          <path d={arc} stroke="var(--accent)" strokeDasharray={`${(percent / 100) * length} ${length * 2}`} />
        ) : null}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <div className="text-2xl font-semibold leading-tight kou-tabular">{percent}%</div>
        <div className="text-xs" style={{ color: "var(--ink-2)" }}>
          {label}
        </div>
      </div>
    </div>
  );
}

export interface KouRadarChartProps {
  title: string;
  labels: readonly string[];
  /** Values in [0, max] */
  series: readonly KouPlotSeries[];
  max?: number;
  palette?: KouPlotPalette;
}

export function KouRadarChart({ title, labels, series, max = 100, palette = "shades" }: KouRadarChartProps) {
  const colors = colorsFor(palette, series.length);
  const at = (idx: number, ratio: number) => {
    const angle = (idx / labels.length) * Math.PI * 2 - Math.PI / 2;
    return { x: 150 + Math.cos(angle) * 88 * ratio, y: 120 + Math.sin(angle) * 88 * ratio };
  };
  const ring = (ratios: readonly number[]) =>
    ratios.map((ratio, i) => at(i, ratio)).map((p) => `${p.x},${p.y}`).join(" ");
  return (
    <div>
      <LegendRow series={series} colors={colors} />
      <svg viewBox="0 0 300 240" role="img" aria-label={title} className="block w-full max-w-[380px] mx-auto">
        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <polygon key={ratio} points={ring(labels.map(() => ratio))} fill="none" stroke="var(--rule)" />
        ))}
        {labels.map((label, i) => {
          const end = at(i, 1);
          const text = at(i, 1.17);
          const anchor = Math.abs(text.x - 150) < 8 ? "middle" : text.x > 150 ? "start" : "end";
          return (
            <g key={label}>
              <line x1={150} y1={120} x2={end.x} y2={end.y} stroke="var(--rule)" />
              <text x={text.x} y={text.y + 4} textAnchor={anchor} style={{ fill: "var(--ink-2)", fontSize: 12 }}>
                {label}
              </text>
            </g>
          );
        })}
        {series.map((item, idx) => (
          <polygon
            key={item.name}
            points={ring(item.values.map((value) => value / max))}
            fill={colors[idx]}
            fillOpacity={0.12}
            stroke={colors[idx]}
            strokeWidth={2}
            strokeLinejoin="round"
          >
            <title>{`${item.name}：${labels.map((l, i) => `${l} ${item.values[i]}`).join("，")}`}</title>
          </polygon>
        ))}
      </svg>
    </div>
  );
}
