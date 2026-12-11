import { type HTMLAttributes, type KeyboardEvent, type PointerEvent, type Ref, useId, useMemo } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { useChartDimensions } from "./chart-dimensions";
import { chartBounds, chartRatio, chartTone } from "./chart-model";
import { finiteNumeric } from "./histogram-model";
import { Legend } from "./legend";
import { NumericAxes, numericLayout, numericTicks, numericTickText } from "./numeric-chart";
import type { TelemetryTone } from "./sparkline";

export interface ScatterChartPoint {
  /** Unique across all series, so inspection survives reorder without changing identity. */
  readonly id: string;
  readonly label?: string;
  readonly x: number | null;
  readonly y: number | null;
}
export interface ScatterChartSeries {
  readonly id: string;
  readonly label: string;
  readonly data: readonly ScatterChartPoint[];
  readonly tone?: TelemetryTone;
}
export interface ScatterChartProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly series: readonly ScatterChartSeries[];
  readonly xMin?: number;
  readonly xMax?: number;
  readonly yMin?: number;
  readonly yMax?: number;
  readonly xUnit?: string;
  readonly yUnit?: string;
  readonly formatX?: (value: number) => string;
  readonly formatY?: (value: number) => string;
  readonly label?: string;
  readonly height?: number;
  readonly showGrid?: boolean;
  readonly showLegend?: boolean;
  readonly showDataTable?: boolean;
  readonly dataTableLabel?: string;
  readonly legendInteractive?: boolean;
  readonly hiddenSeries?: readonly string[];
  readonly defaultHiddenSeries?: readonly string[];
  readonly onHiddenSeriesChange?: (hidden: readonly string[]) => void;
  readonly activeId?: string | null;
  readonly defaultActiveId?: string | null;
  readonly onActiveIdChange?: (id: string | null) => void;
  readonly interactive?: boolean;
  readonly pointRadius?: number;
  readonly hitRadius?: number;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}

export function ScatterChart({
  ref,
  series: input,
  xMin,
  xMax,
  yMin,
  yMax,
  xUnit,
  yUnit,
  formatX = String,
  formatY = String,
  label = "Scatter chart",
  height = 220,
  showGrid = true,
  showLegend = true,
  showDataTable = true,
  dataTableLabel,
  legendInteractive = false,
  hiddenSeries,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  activeId,
  defaultActiveId = null,
  onActiveIdChange,
  interactive = true,
  pointRadius = 4,
  hitRadius = 12,
  emptyLabel = "No data",
  invalidDataLabel = "Series IDs and all point IDs must be unique",
  className,
  ...rest
}: ScatterChartProps) {
  const valid =
    uniqueIds(input.map((series) => series.id)) &&
    uniqueIds(input.flatMap((series) => series.data.map((point) => point.id)));
  const series = useMemo(
    () =>
      (valid ? input : []).map((entry, order) => ({ ...entry, order, tone: entry.tone ?? chartTone(order) })),
    [input, valid],
  );
  const visibility = useControllableState(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange);
  const selected = useControllableState(activeId, defaultActiveId, onActiveIdChange);
  const complete = series
    .filter((entry) => !visibility.current.includes(entry.id))
    .flatMap((entry) =>
      entry.data.flatMap((point) =>
        finiteNumeric(point.x) && finiteNumeric(point.y)
          ? [
              {
                ...point,
                x: point.x,
                y: point.y,
                seriesId: entry.id,
                seriesLabel: entry.label,
                tone: entry.tone,
                order: entry.order,
              },
            ]
          : [],
      ),
    );
  const xBounds = chartBounds([complete.map((point) => point.x)], xMin, xMax);
  const yBounds = chartBounds([complete.map((point) => point.y)], yMin, yMax);
  const safeHeight = Number.isFinite(height) ? Math.max(100, height) : 220;
  const dimensions = useChartDimensions(safeHeight),
    { width, height: plotHeight, fontSize, node } = dimensions;
  const descriptionId = useId(),
    clipId = useId();
  const xTicks = numericTicks(xBounds.min, xBounds.max),
    yTicks = numericTicks(yBounds.min, yBounds.max);
  const xText = (value: number) => `${formatX(value)}${xUnit ? ` ${xUnit}` : ""}`;
  const yText = (value: number) => `${formatY(value)}${yUnit ? ` ${yUnit}` : ""}`;
  const axisX = (value: number) => `${numericTickText(value, formatX)}${xUnit ? ` ${xUnit}` : ""}`;
  const axisY = (value: number) => `${numericTickText(value, formatY)}${yUnit ? ` ${yUnit}` : ""}`;
  const box = numericLayout(width, plotHeight, fontSize, yTicks.map(axisY), showGrid);
  const xAt = (value: number) => box.left + chartRatio(value, xBounds.min, xBounds.max) * box.width;
  const yAt = (value: number) => box.top + (1 - chartRatio(value, yBounds.min, yBounds.max)) * box.height;
  const points = complete
    .filter(
      (point) =>
        point.x >= xBounds.min && point.x <= xBounds.max && point.y >= yBounds.min && point.y <= yBounds.max,
    )
    .map((point) => ({ ...point, plotX: xAt(point.x), plotY: yAt(point.y) }));
  const active = points.find((point) => point.id === selected.current);
  const radius = Number.isFinite(pointRadius) ? Math.min(12, Math.max(2, pointRadius)) : 4;
  const threshold = Number.isFinite(hitRadius) ? Math.min(40, Math.max(4, hitRadius)) : 12;
  const hasData = points.length > 0;
  const describe = (point: (typeof points)[number]) =>
    `${point.seriesLabel} — ${point.label ?? point.id}: X ${xText(point.x)}, Y ${yText(point.y)}`;
  const announcement = active ? describe(active) : "";
  const keyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      !interactive ||
      !hasData ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const position = points.findIndex((point) => point.id === active?.id);
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = points.length - 1;
    else if (event.key === "ArrowRight") next = Math.min(points.length - 1, position + 1);
    else if (event.key === "ArrowLeft") next = position < 0 ? points.length - 1 : Math.max(0, position - 1);
    else if (event.key === "Escape") {
      event.preventDefault();
      selected.set(null);
      return;
    } else return;
    event.preventDefault();
    selected.set(points[next]?.id ?? null);
  };
  const pointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive || !hasData || !node) return;
    const rect = node.getBoundingClientRect(),
      x = event.clientX - rect.left,
      y = event.clientY - rect.top;
    if (x < box.left || x > box.left + box.width || y < box.top || y > box.top + box.height) {
      selected.set(null);
      return;
    }
    let nearest: string | null = null,
      distance = threshold ** 2;
    for (const point of points) {
      const current = (point.plotX - x) ** 2 + (point.plotY - y) ** 2;
      if (current <= distance && (current < distance || nearest === null)) {
        distance = current;
        nearest = point.id;
      }
    }
    selected.set(nearest);
  };
  return (
    <div {...rest} ref={ref} className={cx("rk-scatter-chart rk-numeric-chart", className)}>
      {!valid ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : (
        <>
          {showLegend && (
            <Legend
              label={`${label} legend`}
              interactive={legendInteractive}
              hiddenSeries={visibility.current}
              onHiddenSeriesChange={visibility.set}
              items={series.map((entry) => ({
                id: entry.id,
                label: entry.label,
                tone: entry.tone,
                marker: entry.order % 2 ? "square" : "dot",
                value: entry.data.filter((point) => finiteNumeric(point.x) && finiteNumeric(point.y)).length,
              }))}
            />
          )}
          <div className="rk-numeric-hud">{announcement || `${points.length} points`}</div>
          <span className="rk-sr-only" aria-live="polite">
            {announcement}
          </span>
          <span className="rk-sr-only" id={descriptionId}>
            {hasData ? "Use Left and Right, Home and End to inspect points in input order" : emptyLabel}
          </span>
          <div
            ref={dimensions.ref}
            className="rk-numeric-chart-plot"
            role="img"
            aria-label={label}
            aria-describedby={descriptionId}
            tabIndex={interactive && hasData ? 0 : undefined}
            style={{ height: `calc(${safeHeight}px * var(--rk-scale, 1))` }}
            onKeyDown={keyboard}
            onPointerMove={pointer}
            onPointerLeave={() => {
              if (interactive) selected.set(null);
            }}
            onBlur={() => {
              if (interactive) selected.set(null);
            }}
          >
            {!hasData && <span className="rk-chart-empty">{emptyLabel}</span>}
            <svg
              viewBox={`0 0 ${width} ${plotHeight}`}
              width={width}
              height={plotHeight}
              aria-hidden="true"
              data-rk-empty={!hasData || undefined}
            >
              <defs>
                <clipPath id={clipId}>
                  <rect x={box.left} y={box.top} width={box.width} height={box.height} />
                </clipPath>
              </defs>
              {showGrid && (
                <NumericAxes
                  xTicks={xTicks}
                  yTicks={yTicks}
                  xAt={xAt}
                  yAt={yAt}
                  formatX={axisX}
                  formatY={axisY}
                  box={box}
                  fontSize={fontSize}
                />
              )}
              {active && (
                <g>
                  <line
                    className="rk-numeric-crosshair"
                    x1={active.plotX}
                    x2={active.plotX}
                    y1={box.top}
                    y2={box.top + box.height}
                  />
                  <line
                    className="rk-numeric-crosshair"
                    x1={box.left}
                    x2={box.left + box.width}
                    y1={active.plotY}
                    y2={active.plotY}
                  />
                </g>
              )}
              <g clipPath={`url(#${clipId})`}>
                {points.map((point) => {
                  const props = {
                    className: "rk-scatter-point rk-chart-tone",
                    "data-rk-point": point.id,
                    "data-rk-series": point.seriesId,
                    "data-rk-tone": point.tone,
                    "data-rk-active": point.id === active?.id || undefined,
                  };
                  return point.order % 2 ? (
                    <rect
                      key={point.id}
                      {...props}
                      x={point.plotX - radius * 0.75}
                      y={point.plotY - radius * 0.75}
                      width={radius * 1.5}
                      height={radius * 1.5}
                      transform={`rotate(45 ${point.plotX} ${point.plotY})`}
                    >
                      <title>{describe(point)}</title>
                    </rect>
                  ) : (
                    <circle key={point.id} {...props} cx={point.plotX} cy={point.plotY} r={radius}>
                      <title>{describe(point)}</title>
                    </circle>
                  );
                })}
              </g>
            </svg>
          </div>
          {showDataTable && (
            <div className="rk-sr-only">
              <table>
                <caption>{dataTableLabel ?? `${label} data`}</caption>
                <thead>
                  <tr>
                    <th scope="col">Series</th>
                    <th scope="col">Point</th>
                    <th scope="col">X{xUnit ? ` (${xUnit})` : ""}</th>
                    <th scope="col">Y{yUnit ? ` (${yUnit})` : ""}</th>
                  </tr>
                </thead>
                <tbody>
                  {series.flatMap((entry) =>
                    entry.data.map((point) => (
                      <tr key={point.id}>
                        <th scope="row">{entry.label}</th>
                        <td>{point.label ?? point.id}</td>
                        <td>{finiteNumeric(point.x) ? formatX(point.x) : "—"}</td>
                        <td>{finiteNumeric(point.y) ? formatY(point.y) : "—"}</td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
