import { useEffect, useMemo, useRef, useState } from "react";
import { useKouLocale } from "./locale-context.js";

export interface KouTrendPoint {
  label: string;
  /** Primary metric normalized or raw in [0, maxValue] */
  primary: number;
  /** Optional secondary comparison series in [0, maxValue] */
  secondary?: number;
  /** Formatted hover summary (e.g. "W12 · 23 · 5.9x") */
  readout?: string;
}

export interface KouTrendChartProps {
  title: string;
  primaryLegend: string;
  secondaryLegend?: string;
  points: readonly KouTrendPoint[];
  maxValue?: number;
  thresholdValue?: number;
}

export function KouTrendChart({
  title,
  primaryLegend,
  secondaryLegend,
  points,
  maxValue = 100,
  thresholdValue = 80
}: KouTrendChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number>(Math.max(0, points.length - 1));

  // Draw at the container's real width so the chart fills it and text stays 12px
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(520);
  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(240, Math.round(entry.contentRect.width)));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const geometry = useMemo(() => {
    const xStart = 36;
    const xEnd = width - 18;
    const yTop = 20;
    const yBottom = 130;
    const spanX = points.length > 1 ? (xEnd - xStart) / (points.length - 1) : 0;

    const toY = (val: number): number => {
      const ratio = Math.max(0, Math.min(1, val / maxValue));
      return Number((yBottom - ratio * (yBottom - yTop)).toFixed(1));
    };

    const coords = points.map((pt, idx) => ({
      x: Number((xStart + idx * spanX).toFixed(1)),
      yPrimary: toY(pt.primary),
      ySecondary: pt.secondary !== undefined ? toY(pt.secondary) : null,
      pt
    }));

    const primaryLine = coords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x} ${c.yPrimary}`)
      .join(" ");

    const primaryArea =
      coords.length > 0
        ? `${primaryLine} L${coords[coords.length - 1].x} ${yBottom} L${coords[0].x} ${yBottom} Z`
        : "";

    const secondaryCoords = coords.filter((c) => c.ySecondary !== null);
    const secondaryLine = secondaryCoords
      .map((c, i) => `${i === 0 ? "M" : "L"}${c.x} ${c.ySecondary}`)
      .join(" ");

    return {
      coords,
      primaryLine,
      primaryArea,
      secondaryLine,
      yThreshold: toY(thresholdValue),
      yTop,
      yBottom
    };
  }, [points, maxValue, thresholdValue, width]);

  const activePoint = points[hoverIdx] ?? points[points.length - 1];
  const readoutText =
    activePoint?.readout ??
    (activePoint ? `${activePoint.label} · ${activePoint.primary}` : "");

  const tickIndices = useMemo(() => {
    if (points.length <= 5) return points.map((_, i) => i);
    const step = Math.max(1, Math.ceil((points.length - 1) / 4));
    const indices: number[] = [];
    for (let i = 0; i < points.length - 1 - step / 2; i += step) {
      indices.push(i);
    }
    indices.push(points.length - 1);
    return indices;
  }, [points]);

  return (
    <div className="space-y-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold">{title}</span>
        <div className="flex flex-wrap items-center gap-4" style={{ color: "var(--ink-2)" }}>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-0.5 inline-block"
              style={{ backgroundColor: "var(--accent)" }}
            />
            {primaryLegend}
          </span>
          {secondaryLegend ? (
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-0.5 inline-block border-t border-dashed"
                style={{ borderColor: "var(--ink-2)" }}
              />
              {secondaryLegend}
            </span>
          ) : null}
          <span
            className="font-semibold kou-tabular"
            style={{ color: "var(--ink-1)" }}
          >
            {readoutText}
          </span>
        </div>
      </div>

      <div ref={frameRef} className="w-full overflow-x-auto">
        <svg width={width} height={154} viewBox={`0 0 ${width} 154`} className="block">
          <line
            x1="28"
            y1={geometry.yTop}
            x2={width - 12}
            y2={geometry.yTop}
            stroke="currentColor"
            style={{ color: "var(--rule)" }}
            strokeWidth="1"
          />
          <line
            x1="28"
            y1={geometry.yThreshold}
            x2={width - 12}
            y2={geometry.yThreshold}
            stroke="currentColor"
            strokeDasharray="2 3"
            style={{ color: "var(--rule-strong)" }}
            strokeWidth="1"
          />
          <line
            x1="28"
            y1={geometry.yBottom}
            x2={width - 12}
            y2={geometry.yBottom}
            stroke="currentColor"
            style={{ color: "var(--rule-strong)" }}
            strokeWidth="1"
          />

          <text
            x="0"
            y={geometry.yTop + 4}
            className="kou-tabular"
            style={{ fill: "var(--ink-3)", fontSize: "12px" }}
          >
            {maxValue}
          </text>
          <text
            x="6"
            y={geometry.yThreshold + 4}
            className="kou-tabular"
            style={{ fill: "var(--ink-2)", fontSize: "12px" }}
          >
            {thresholdValue}
          </text>
          <text
            x="12"
            y={geometry.yBottom + 4}
            className="kou-tabular"
            style={{ fill: "var(--ink-3)", fontSize: "12px" }}
          >
            0
          </text>

          {geometry.primaryArea ? (
            <path
              d={geometry.primaryArea}
              style={{ fill: "var(--accent)", opacity: 0.09 }}
            />
          ) : null}
          {geometry.primaryLine ? (
            <path
              d={geometry.primaryLine}
              fill="none"
              style={{ stroke: "var(--accent)" }}
              strokeWidth="2"
              strokeLinecap="round"
            />
          ) : null}
          {geometry.secondaryLine ? (
            <path
              d={geometry.secondaryLine}
              fill="none"
              strokeDasharray="3 3"
              style={{ stroke: "var(--ink-2)" }}
              strokeWidth="1.5"
            />
          ) : null}

          {geometry.coords.map((c, idx) => (
            <circle
              key={c.pt.label}
              cx={c.x}
              cy={c.yPrimary}
              r={idx === hoverIdx ? 4.4 : 3.3}
              onMouseEnter={() => setHoverIdx(idx)}
              style={{
                fill: "var(--vp-bg)",
                stroke: "var(--accent)",
                strokeWidth: 2,
                cursor: "pointer"
              }}
            />
          ))}

          {tickIndices.map((idx) => {
            const c = geometry.coords[idx];
            if (!c) return null;
            return (
              <text
                key={c.pt.label}
                x={c.x}
                y="149"
                textAnchor="middle"
                className="kou-tabular"
                style={{ fill: "var(--ink-3)", fontSize: "12px" }}
              >
                {c.pt.label}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

export type KouHeatLevel = 1 | 2 | 3 | 4 | 5;

export interface KouHeatmapRow {
  label: string;
  levels: readonly KouHeatLevel[];
}

export interface KouMonochromeHeatmapProps {
  title: string;
  rows: readonly KouHeatmapRow[];
  columnPrefix?: string;
  caption?: string;
}

export function KouMonochromeHeatmap({
  title,
  rows,
  columnPrefix = "W",
  caption
}: KouMonochromeHeatmapProps) {
  const { t } = useKouLocale();
  const initialReadout =
    rows.length > 0
      ? `${rows[0].label} · ${columnPrefix}${rows[0].levels.length} · L${
          rows[0].levels[rows[0].levels.length - 1] ?? 1
        }`
      : "";
  const [readout, setReadout] = useState(initialReadout);

  return (
    <div className="flex flex-col justify-between space-y-3 min-w-0">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold">{title}</span>
        <span className="kou-tabular" style={{ color: "var(--ink-2)" }}>
          {readout}
        </span>
      </div>

      <div className="space-y-2 py-1 overflow-x-auto">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-2">
            <span
              className="font-mono text-xs w-24 shrink-0 truncate"
              style={{ color: "var(--ink-2)" }}
            >
              {row.label}
            </span>
            <div
              className="grid gap-1.5 flex-1 min-w-[160px]"
              style={{
                gridTemplateColumns: `repeat(${Math.max(1, row.levels.length)}, minmax(0, 1fr))`
              }}
            >
              {row.levels.map((lvl, colIdx) => (
                <div
                  key={`${row.label}-${colIdx}`}
                  onMouseEnter={() =>
                    setReadout(`${row.label} · ${columnPrefix}${colIdx + 1} · L${lvl}`)
                  }
                  className="kou-heat-cell h-4 cursor-pointer"
                  style={{ backgroundColor: `var(--h${lvl})` }}
                  title={`${row.label} · ${columnPrefix}${colIdx + 1} · L${lvl}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ color: "var(--ink-3)" }}
      >
        <span>{caption ?? t("heatmapCaption")}</span>
        <div className="flex items-center gap-1">
          <span>{t("heatmapLow")}</span>
          {([1, 2, 3, 4, 5] as const).map((lvl) => (
            <span
              key={lvl}
              className="w-3 h-3 inline-block"
              style={{
                backgroundColor: `var(--h${lvl})`,
                borderRadius: "var(--heat-radius)"
              }}
            />
          ))}
          <span>{t("heatmapHigh")}</span>
        </div>
      </div>
    </div>
  );
}
