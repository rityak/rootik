import {
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx } from "../lib/cx";
import { buildBezierArea, buildBezierLine, computeBounds, mapSeriesToPoints } from "./path";
import type { TelemetryTone } from "./sparkline";

export interface AreaChartSeries {
  readonly id: string;
  readonly label: string;
  readonly data: readonly number[];
  readonly tone?: TelemetryTone;
  readonly dashed?: boolean;
}

export interface AreaChartProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly series: readonly AreaChartSeries[];
  readonly labels?: readonly string[];
  readonly height?: number;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly min?: number;
  readonly max?: number;
  readonly showGrid?: boolean;
  readonly showLegend?: boolean;
  readonly interactive?: boolean;
  readonly label?: string;
}

const DEFAULT_FORMAT = (value: number): string => {
  if (Math.abs(value) >= 100) {
    return String(Math.round(value));
  }
  return String(Math.round(value * 10) / 10);
};

export function AreaChart({
  ref,
  series,
  labels,
  height = 172,
  unit,
  formatValue = DEFAULT_FORMAT,
  min = 0,
  max,
  showGrid = true,
  showLegend = true,
  interactive = true,
  label = "Telemetry chart",
  className,
  ...rest
}: AreaChartProps) {
  const baseId = useId();
  const plotRef = useRef<HTMLDivElement>(null);
  const [plotWidth, setPlotWidth] = useState(560);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    const node = plotRef.current;
    if (!node) {
      return;
    }
    const measure = () => {
      const next = Math.max(220, Math.round(node.getBoundingClientRect().width));
      setPlotWidth((prev) => (Math.abs(prev - next) >= 2 ? next : prev));
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      return;
    }
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => {
      ro.disconnect();
    };
  }, []);

  const maxPoints = useMemo(() => Math.max(0, ...series.map((s) => s.data.length)), [series]);

  const padLeft = 46;
  const padRight = 10;
  const padTop = 12;
  const padBottom = labels && labels.length > 0 ? 24 : 10;
  const baselineY = height - padBottom;

  const bounds = useMemo(() => {
    const raw = computeBounds(
      series.map((s) => s.data),
      min,
      max,
    );
    if (max === undefined) {
      return { min: raw.min, max: raw.max + (raw.max - raw.min) * 0.12 };
    }
    return raw;
  }, [series, min, max]);

  const plotted = useMemo(
    () =>
      series.map((s) => {
        const points = mapSeriesToPoints(s.data, {
          width: plotWidth,
          height,
          padLeft,
          padRight,
          padTop,
          padBottom,
          min: bounds.min,
          max: bounds.max,
        });
        return {
          series: s,
          points,
          line: buildBezierLine(points),
          area: buildBezierArea(points, baselineY),
        };
      }),
    [series, plotWidth, height, padBottom, bounds, baselineY],
  );

  const gridTicks = useMemo(() => {
    const steps = 3;
    const plotH = Math.max(1, height - padTop - padBottom);
    return Array.from({ length: steps + 1 }, (_, i) => {
      const ratio = i / steps;
      const y = padTop + ratio * plotH;
      const val = bounds.max - ratio * (bounds.max - bounds.min);
      return { y, val };
    });
  }, [bounds, height, padBottom]);

  const xAxisTicks = useMemo(() => {
    if (!labels || labels.length === 0) {
      return [];
    }
    if (labels.length <= 5) {
      return labels.map((text, idx) => ({
        idx,
        text,
        x:
          labels.length === 1
            ? padLeft
            : padLeft + (idx / (labels.length - 1)) * Math.max(1, plotWidth - padLeft - padRight),
      }));
    }
    const count = 5;
    return Array.from({ length: count }, (_, i) => {
      const idx = Math.round((i / (count - 1)) * (labels.length - 1));
      const x = padLeft + (idx / (labels.length - 1)) * Math.max(1, plotWidth - padLeft - padRight);
      return { idx, text: labels[idx] ?? "", x };
    });
  }, [labels, plotWidth]);

  const updatePointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive || maxPoints < 2 || !plotRef.current) {
      return;
    }
    const rect = plotRef.current.getBoundingClientRect();
    const localX = event.clientX - rect.left;
    const plotW = Math.max(1, plotWidth - padLeft - padRight);
    const ratio = Math.min(1, Math.max(0, (localX - padLeft) / plotW));
    setHoverIdx(Math.round(ratio * (maxPoints - 1)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || maxPoints < 2) {
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setHoverIdx((prev) => (prev === null ? 0 : Math.min(maxPoints - 1, prev + 1)));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setHoverIdx((prev) => (prev === null ? maxPoints - 1 : Math.max(0, prev - 1)));
    } else if (event.key === "Escape") {
      setHoverIdx(null);
    }
  };

  const safeHoverIdx = hoverIdx !== null && maxPoints > 0 ? Math.min(hoverIdx, maxPoints - 1) : null;
  const activeIndex = safeHoverIdx !== null ? safeHoverIdx : maxPoints > 0 ? maxPoints - 1 : null;
  const activeTimeLabel =
    activeIndex !== null && labels && labels[activeIndex] !== undefined ? labels[activeIndex] : undefined;

  const crosshairX =
    safeHoverIdx !== null && maxPoints >= 2
      ? padLeft + (safeHoverIdx / (maxPoints - 1)) * Math.max(1, plotWidth - padLeft - padRight)
      : null;

  const liveAnnouncement =
    safeHoverIdx !== null
      ? [
          activeTimeLabel,
          ...plotted.map(({ series: s }) => {
            const val = s.data[Math.min(safeHoverIdx, s.data.length - 1)] ?? 0;
            return `${s.label}: ${formatValue(val)}${unit ? ` ${unit}` : ""}`;
          }),
        ]
          .filter(Boolean)
          .join(", ")
      : "";

  return (
    <div ref={ref} className={cx("rk-area-chart", className)} {...rest}>
      {showLegend ? (
        <div className="rk-area-chart-header">
          <div className="rk-area-chart-legend">
            {plotted.map(({ series: s }, idx) => {
              const sampleVal =
                activeIndex !== null ? (s.data[Math.min(activeIndex, s.data.length - 1)] ?? 0) : null;
              return (
                <div
                  key={s.id}
                  className="rk-area-chart-legend-item"
                  data-rk-tone={s.tone && s.tone !== "accent" ? s.tone : undefined}
                  data-rk-series-idx={idx}
                  data-rk-dashed={s.dashed ? "true" : undefined}
                >
                  <span className="rk-area-chart-swatch" aria-hidden="true" />
                  <span className="rk-area-chart-series-name">{s.label}</span>
                  {sampleVal !== null ? (
                    <span className="rk-area-chart-series-val">
                      {formatValue(sampleVal)}
                      {unit ? `\u00A0${unit}` : ""}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
          {activeTimeLabel ? (
            <span className="rk-area-chart-time" data-rk-hovered={safeHoverIdx !== null ? "true" : undefined}>
              {activeTimeLabel}
            </span>
          ) : null}
        </div>
      ) : null}

      <span className="rk-sr-only" aria-live="polite">
        {liveAnnouncement}
      </span>

      <div
        ref={plotRef}
        role="img"
        aria-label={label}
        tabIndex={interactive && maxPoints >= 2 ? 0 : undefined}
        className="rk-area-chart-plot"
        style={{ height }}
        onPointerMove={updatePointer}
        onPointerLeave={() => setHoverIdx(null)}
        onBlur={() => setHoverIdx(null)}
        onKeyDown={handleKeyDown}
      >
        <svg viewBox={`0 0 ${plotWidth} ${height}`} width={plotWidth} height={height} aria-hidden="true">
          <defs>
            {plotted.map(({ series: s }, idx) => (
              <linearGradient
                key={s.id}
                id={`${baseId}-grad-${idx}`}
                className="rk-area-chart-series"
                data-rk-tone={s.tone && s.tone !== "accent" ? s.tone : undefined}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.24" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {showGrid
            ? gridTicks.map((tick) => (
                <g key={tick.y} className="rk-area-chart-grid-row">
                  <line
                    x1={padLeft}
                    y1={tick.y}
                    x2={plotWidth - padRight}
                    y2={tick.y}
                    className="rk-area-chart-grid-line"
                  />
                  <text x={padLeft - 6} y={tick.y + 3} textAnchor="end" className="rk-area-chart-axis">
                    {formatValue(tick.val)}
                  </text>
                </g>
              ))
            : null}

          {xAxisTicks.map((tick) => (
            <text
              key={`${tick.idx}-${tick.text}`}
              x={tick.x}
              y={height - 4}
              textAnchor={
                tick.idx === 0 ? "start" : tick.idx === (labels?.length ?? 1) - 1 ? "end" : "middle"
              }
              className="rk-area-chart-axis"
            >
              {tick.text}
            </text>
          ))}

          {plotted.map(({ series: s, points, line, area }, idx) => {
            const pointAtCrosshair =
              safeHoverIdx !== null && points[safeHoverIdx]
                ? points[safeHoverIdx]
                : points[points.length - 1];
            return (
              <g
                key={s.id}
                className="rk-area-chart-series"
                data-rk-tone={s.tone && s.tone !== "accent" ? s.tone : undefined}
                data-rk-series-idx={idx}
              >
                {area ? (
                  <path className="rk-area-chart-fill" d={area} fill={`url(#${baseId}-grad-${idx})`} />
                ) : null}
                {line ? (
                  <path
                    className="rk-area-chart-line"
                    d={line}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={s.dashed ? "4 3" : undefined}
                  />
                ) : null}
                {pointAtCrosshair ? (
                  <circle
                    className="rk-area-chart-dot"
                    cx={pointAtCrosshair.x}
                    cy={pointAtCrosshair.y}
                    r={safeHoverIdx !== null ? "3.2" : "2.2"}
                    fill="currentColor"
                  />
                ) : null}
              </g>
            );
          })}

          {crosshairX !== null ? (
            <line
              x1={crosshairX}
              y1={padTop}
              x2={crosshairX}
              y2={baselineY}
              className="rk-area-chart-crosshair"
            />
          ) : null}
        </svg>
      </div>
    </div>
  );
}
