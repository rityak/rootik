import { type KeyboardEvent, type PointerEvent, useId, useMemo, useState } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import type { AreaChartProps, AreaChartSeries } from "./area-chart";
import { ChartDataTable } from "./chart-data-table";
import { useChartDimensions } from "./chart-dimensions";
import { chartRatio, chartTone, formatChartValue, sampleAt, shortenAxisLabel } from "./chart-model";
import { Legend } from "./legend";
import { buildCurveArea, buildCurveLine, computeBounds, mapSeriesToPoints, type SvgPoint } from "./path";

interface CartesianSeries extends Omit<AreaChartSeries, "data"> {
  readonly data: readonly (number | null)[];
}
interface CartesianChartProps extends Omit<AreaChartProps, "series"> {
  readonly series: readonly CartesianSeries[];
  readonly kind: "area" | "line";
}

export function CartesianChart({
  kind,
  curve = kind === "line" ? "linear" : "smooth",
  hiddenSeries,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  legendInteractive = false,
  showDataTable = kind === "line",
  dataTableLabel,
  emptyLabel = "No data",
  invalidDataLabel = "Series IDs must be unique",
  ref,
  series: inputSeries,
  labels,
  height = 172,
  unit,
  formatValue = formatChartValue,
  min = kind === "area" ? 0 : undefined,
  max,
  showGrid = true,
  showLegend = true,
  interactive = true,
  label = "Telemetry chart",
  className,
  ...rest
}: CartesianChartProps) {
  const valid = uniqueIds(inputSeries.map((entry) => entry.id));
  const visibility = useControllableState(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange);
  const series = useMemo(
    () =>
      (valid ? inputSeries : []).map((entry, index) => ({
        ...entry,
        data: entry.data.map((value) => value ?? Number.NaN),
        tone: entry.tone ?? chartTone(index),
        order: index,
      })),
    [inputSeries, valid],
  );
  const visibleSeries = useMemo(
    () => series.filter((entry) => !visibility.current.includes(entry.id)),
    [series, visibility.current],
  );
  const hasData = visibleSeries.some((entry) => entry.data.some(Number.isFinite));
  const baseId = useId();
  const safeHeight = Number.isFinite(height) ? Math.max(80, height) : 172;
  const dimensions = useChartDimensions(safeHeight);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const { width: plotWidth, height: plotHeight, fontSize: axisFontSize, node: plotNode } = dimensions;

  const maxPoints = useMemo(
    () => Math.max(labels?.length ?? 0, ...series.map((entry) => entry.data.length)),
    [series, labels],
  );

  const bounds = useMemo(() => {
    const raw = computeBounds(
      visibleSeries.map((entry) => entry.data),
      min,
      max,
    );
    if (max === undefined || !Number.isFinite(max)) {
      return { min: raw.min, max: Math.min(Number.MAX_VALUE, raw.max + (raw.max / 8 - raw.min / 8)) };
    }
    return raw;
  }, [visibleSeries, min, max]);

  const tickValues = [
    ...new Set([
      bounds.max,
      bounds.max * (2 / 3) + bounds.min / 3,
      bounds.max / 3 + bounds.min * (2 / 3),
      bounds.min,
    ]),
  ];
  const longestYLabel = Math.max(...tickValues.map((value) => Array.from(formatValue(value)).length));
  const padLeft = showGrid
    ? Math.min(Math.max(32, longestYLabel * axisFontSize * 0.62 + axisFontSize), plotWidth * 0.45)
    : Math.min(axisFontSize, plotWidth * 0.1);
  const padRight = Math.min(axisFontSize, plotWidth * 0.1);
  const padTop = Math.min(axisFontSize, plotHeight * 0.15);
  const padBottom = Math.min(labels?.length ? axisFontSize * 2.2 : axisFontSize, plotHeight * 0.3);
  const plotW = Math.max(1, plotWidth - padLeft - padRight);
  const baselineY = plotHeight - padBottom;

  const plotted = useMemo(
    () =>
      visibleSeries.map((entry) => {
        const points = mapSeriesToPoints(entry.data, {
          width: plotWidth,
          height: plotHeight,
          padLeft,
          padRight,
          padTop,
          padBottom,
          min: bounds.min,
          max: bounds.max,
          domainLength: maxPoints,
        });
        const segments: SvgPoint[][] = [];
        let segment: SvgPoint[] = [];
        for (let index = 0; index < points.length; index += 1) {
          const point = points[index];
          if (point && sampleAt(entry.data, index) !== undefined) {
            segment.push(point);
          } else if (segment.length > 0) {
            segments.push(segment);
            segment = [];
          }
        }
        if (segment.length > 0) segments.push(segment);
        return {
          series: entry,
          points,
          isolatedPoints: segments.filter((part) => part.length === 1).flat(),
          line: segments.map((part) => buildCurveLine(part, curve)).join(" "),
          area:
            kind === "area"
              ? segments
                  .filter((part) => part.length > 1)
                  .map((part) => buildCurveArea(part, baselineY, curve))
                  .join(" ")
              : "",
        };
      }),
    [
      visibleSeries,
      plotWidth,
      plotHeight,
      padLeft,
      padRight,
      padTop,
      padBottom,
      bounds,
      baselineY,
      maxPoints,
      curve,
      kind,
    ],
  );

  const xAxisTicks = useMemo(() => {
    if (!labels?.length || maxPoints === 0) return [];
    const labelLength = Math.max(...labels.map((text) => Array.from(text).length), 1);
    const count = Math.min(
      labels.length,
      5,
      Math.max(2, Math.floor(plotW / Math.min(140, labelLength * axisFontSize * 0.62 + 20))),
    );
    const ticks = Array.from({ length: count }, (_, position) => {
      const index = count === 1 ? 0 : Math.round((position / (count - 1)) * (labels.length - 1));
      return {
        index,
        text: labels[index] ?? "",
        x: padLeft + (index / Math.max(1, maxPoints - 1)) * plotW,
        position,
      };
    });
    return ticks.map((tick, position) => {
      const previous = ticks[position - 1];
      const next = ticks[position + 1];
      // Edge labels point into the plot; reserve their neighbor's half of the interval.
      const left = previous ? tick.x - previous.x : Number.POSITIVE_INFINITY;
      const right = next ? next.x - tick.x : Number.POSITIVE_INFINITY;
      const interval = Math.min(left, right);
      const width = count === 1 ? plotW : interval * (previous && next ? 1 : 0.5) - 8;
      return { ...tick, width };
    });
  }, [labels, maxPoints, plotW, padLeft, axisFontSize]);

  const updatePointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive || !hasData || maxPoints < 2 || !plotNode) return;
    const rect = plotNode.getBoundingClientRect();
    const localX = event.clientX - rect.left;
    const ratio = Math.min(1, Math.max(0, (localX - padLeft) / plotW));
    setHoverIdx(Math.round(ratio * (maxPoints - 1)));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || !hasData || maxPoints < 2) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setHoverIdx((previous) => (previous === null ? 0 : Math.min(maxPoints - 1, previous + 1)));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setHoverIdx((previous) => (previous === null ? maxPoints - 1 : Math.max(0, previous - 1)));
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setHoverIdx(event.key === "Home" ? 0 : maxPoints - 1);
    } else if (event.key === "Escape") {
      if (hoverIdx !== null) {
        event.preventDefault();
        setHoverIdx(null);
      }
    }
  };

  const safeHoverIdx = hoverIdx !== null && maxPoints > 0 ? Math.min(hoverIdx, maxPoints - 1) : null;
  const activeIndex = safeHoverIdx ?? (maxPoints > 0 ? maxPoints - 1 : null);
  const activeTimeLabel = activeIndex === null ? undefined : labels?.[activeIndex];
  const crosshairX =
    safeHoverIdx !== null && maxPoints >= 2 ? padLeft + (safeHoverIdx / (maxPoints - 1)) * plotW : null;

  const liveAnnouncement =
    safeHoverIdx === null
      ? ""
      : [
          activeTimeLabel,
          ...visibleSeries.map((entry) => {
            const value = sampleAt(entry.data, safeHoverIdx);
            return `${entry.label}: ${value === undefined ? "no data" : `${formatValue(value)}${unit ? ` ${unit}` : ""}`}`;
          }),
        ]
          .filter(Boolean)
          .join(", ");

  if (!valid)
    return (
      <div ref={ref} className={cx("rk-area-chart", kind === "line" && "rk-line-chart", className)} {...rest}>
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      </div>
    );
  return (
    <div ref={ref} className={cx("rk-area-chart", kind === "line" && "rk-line-chart", className)} {...rest}>
      {showLegend ? (
        <div className="rk-area-chart-header">
          <Legend
            className="rk-area-chart-legend"
            label={`${label} legend`}
            interactive={legendInteractive}
            hiddenSeries={visibility.current}
            onHiddenSeriesChange={visibility.set}
            items={series.map((entry) => {
              const value = sampleAt(entry.data, activeIndex);
              return {
                id: entry.id,
                label: entry.label,
                tone: entry.tone,
                dashed: entry.dashed,
                value: value === undefined ? "—" : `${formatValue(value)}${unit ? `\u00A0${unit}` : ""}`,
              };
            })}
          />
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
        ref={dimensions.ref}
        role="img"
        aria-label={label}
        tabIndex={interactive && hasData && maxPoints >= 2 ? 0 : undefined}
        className="rk-area-chart-plot"
        style={{ height: `calc(${safeHeight}px * var(--rk-scale, 1))` }}
        onPointerMove={updatePointer}
        onPointerLeave={() => setHoverIdx(null)}
        onBlur={() => setHoverIdx(null)}
        onKeyDown={handleKeyDown}
      >
        {!hasData && <span className="rk-chart-empty">{emptyLabel}</span>}
        <svg
          data-rk-empty={!hasData || undefined}
          viewBox={`0 0 ${plotWidth} ${plotHeight}`}
          width={plotWidth}
          height={plotHeight}
          aria-hidden="true"
        >
          {kind === "area" && (
            <defs>
              {series.map((entry, index) => (
                <linearGradient
                  key={entry.id}
                  id={`${baseId}-grad-${index}`}
                  className="rk-area-chart-series"
                  data-rk-tone={entry.tone && entry.tone !== "accent" ? entry.tone : undefined}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="currentColor" stopOpacity={series.length > 1 ? 0.14 : 0.24} />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              ))}
            </defs>
          )}
          {showGrid
            ? tickValues.map((value) => {
                const y =
                  padTop +
                  (1 - chartRatio(value, bounds.min, bounds.max)) *
                    Math.max(1, plotHeight - padTop - padBottom);
                const text = formatValue(value);
                return (
                  <g key={value} className="rk-area-chart-grid-row">
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={plotWidth - padRight}
                      y2={y}
                      className="rk-area-chart-grid-line"
                    />
                    <text
                      x={padLeft - axisFontSize / 2}
                      y={y + axisFontSize * 0.3}
                      textAnchor="end"
                      className="rk-area-chart-axis"
                    >
                      <title>{text}</title>
                      {shortenAxisLabel(text, padLeft - axisFontSize, axisFontSize)}
                    </text>
                  </g>
                );
              })
            : null}
          {xAxisTicks.map((tick) => (
            <text
              key={tick.index}
              x={tick.x}
              y={plotHeight - axisFontSize * 0.3}
              textAnchor={
                tick.position === 0 ? "start" : tick.position === xAxisTicks.length - 1 ? "end" : "middle"
              }
              className="rk-area-chart-axis"
            >
              <title>{tick.text}</title>
              {shortenAxisLabel(tick.text, tick.width, axisFontSize)}
            </text>
          ))}
          {plotted.map(({ series: entry, points, isolatedPoints, line, area }) => {
            const point =
              activeIndex !== null && sampleAt(entry.data, activeIndex) !== undefined
                ? points[activeIndex]
                : undefined;
            // Sparse curves need visible samples; dense telemetry keeps the lightweight line.
            const markers = (
              maxPoints <= 12
                ? points.filter((_, sampleIndex) => sampleAt(entry.data, sampleIndex) !== undefined)
                : isolatedPoints
            ).filter((sample) => sample !== point);
            return (
              <g
                key={entry.id}
                className="rk-area-chart-series"
                data-rk-tone={entry.tone && entry.tone !== "accent" ? entry.tone : undefined}
                data-rk-series-idx={entry.order}
              >
                {area ? (
                  <path
                    className="rk-area-chart-fill"
                    d={area}
                    fill={`url(#${baseId}-grad-${entry.order})`}
                  />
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
                    strokeDasharray={entry.dashed ? "4 3" : undefined}
                  />
                ) : null}
                {markers.map((sample) => (
                  <circle className="rk-area-chart-sample" key={sample.x} cx={sample.x} cy={sample.y} r="2.3">
                    <title>{`${entry.label}: ${formatValue(sample.value)}${unit ? ` ${unit}` : ""}`}</title>
                  </circle>
                ))}
                {point ? (
                  <circle
                    className="rk-area-chart-dot"
                    cx={point.x}
                    cy={point.y}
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
      {showDataTable && (
        <ChartDataTable
          label={dataTableLabel ?? `${label} data`}
          labels={labels ?? []}
          count={maxPoints}
          series={visibleSeries}
          formatValue={formatValue}
          unit={unit}
        />
      )}
    </div>
  );
}
