import { type HTMLAttributes, type KeyboardEvent, type PointerEvent, type Ref, useId, useMemo } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { ChartDataTable } from "./chart-data-table";
import { useChartDimensions } from "./chart-dimensions";
import {
  chartBounds,
  chartRatio,
  chartTone,
  formatChartValue,
  sampleAt,
  shortenAxisLabel,
} from "./chart-model";
import { Legend } from "./legend";
import type { TelemetryTone } from "./sparkline";
export interface BarChartCategory {
  readonly id: string;
  readonly label: string;
}
export interface BarChartSeries {
  readonly id: string;
  readonly label: string;
  readonly data: readonly (number | null)[];
  readonly tone?: TelemetryTone;
}
export interface BarChartProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly categories: readonly BarChartCategory[];
  readonly series: readonly BarChartSeries[];
  readonly orientation?: "vertical" | "horizontal";
  readonly height?: number;
  readonly label?: string;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly min?: number;
  readonly max?: number;
  readonly showGrid?: boolean;
  readonly showLegend?: boolean;
  readonly legendInteractive?: boolean;
  readonly hiddenSeries?: readonly string[];
  readonly defaultHiddenSeries?: readonly string[];
  readonly onHiddenSeriesChange?: (hidden: readonly string[]) => void;
  readonly interactive?: boolean;
  readonly activeId?: string | null;
  readonly defaultActiveId?: string | null;
  readonly onActiveIdChange?: (id: string | null) => void;
  readonly showDataTable?: boolean;
  readonly dataTableLabel?: string;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}
/** Private renderer shared with stacked bars; only wrappers are exported from rootik. */
export function CategoryChart({
  ref,
  categories,
  series: input,
  orientation = "vertical",
  stacking,
  height = 220,
  label = "Bar chart",
  unit,
  formatValue = formatChartValue,
  min,
  max,
  showGrid = true,
  showLegend = true,
  legendInteractive = false,
  hiddenSeries,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  interactive = true,
  activeId,
  defaultActiveId = null,
  onActiveIdChange,
  showDataTable = true,
  dataTableLabel,
  emptyLabel = "No data",
  invalidDataLabel = "Category and series IDs must be unique",
  className,
  ...rest
}: BarChartProps & { readonly stacking?: "absolute" | "percent" }) {
  const valid =
    uniqueIds(categories.map((category) => category.id)) && uniqueIds(input.map((entry) => entry.id));
  const rows = valid ? categories : [];
  const all = useMemo(
    () =>
      (valid ? input : []).map((entry, order) => ({ ...entry, order, tone: entry.tone ?? chartTone(order) })),
    [input, valid],
  );
  const visibility = useControllableState(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange);
  const series = all.filter((entry) => !visibility.current.includes(entry.id));
  const selected = useControllableState(activeId, defaultActiveId, onActiveIdChange);
  const index = rows.findIndex((category) => category.id === selected.current);
  const active = index < 0 ? null : index;
  const preview = active ?? (rows.length ? rows.length - 1 : null);
  const safeHeight = Number.isFinite(height) ? Math.max(100, height) : 220;
  const dimensions = useChartDimensions(safeHeight);
  const { width, height: plotHeight, fontSize, node } = dimensions;
  // Scale before summation: finite samples may have totals outside the number domain.
  let stackScale = 0;
  if (stacking === "absolute") {
    for (const entry of series)
      for (let position = 0; position < rows.length; position++)
        stackScale = Math.max(stackScale, Math.abs(sampleAt(entry.data, position) ?? 0));
    for (const bound of [min, max])
      if (bound !== undefined && Number.isFinite(bound)) stackScale = Math.max(stackScale, Math.abs(bound));
  }
  stackScale ||= 1;
  const stacks = (stacking ? rows : []).map((_, position) => {
    const values = series.map((entry) => sampleAt(entry.data, position));
    const positiveScale = values.reduce<number>((largest, value) => Math.max(largest, value ?? 0), 0) || 1;
    const negativeScale = values.reduce<number>((largest, value) => Math.max(largest, -(value ?? 0)), 0) || 1;
    const scaled = values.map((value) =>
      stacking === "percent"
        ? (value ?? 0) / ((value ?? 0) < 0 ? negativeScale : positiveScale)
        : (value ?? 0) / stackScale,
    );
    const positive = scaled.reduce((sum, value) => sum + Math.max(0, value), 0);
    const negative = scaled.reduce((sum, value) => sum + Math.min(0, value), 0);
    let above = 0,
      below = 0;
    const segments = scaled.map((value) => {
      const amount =
        stacking === "percent"
          ? value > 0
            ? (value / positive) * 100
            : value < 0
              ? (value / -negative) * 100
              : 0
          : value;
      const start = amount < 0 ? below : above;
      if (amount < 0) below += amount;
      else above += amount;
      return { start, end: amount < 0 ? below : above };
    });
    return { positive: above, negative: below, segments };
  });
  const bounds = stacking
    ? chartBounds(
        [stacks.flatMap((row) => [row.positive, row.negative])],
        min === undefined ? undefined : min / (stacking === "percent" ? 1 : stackScale),
        max === undefined ? undefined : max / (stacking === "percent" ? 1 : stackScale),
        true,
      )
    : chartBounds(
        series.map((entry) => entry.data.slice(0, rows.length)),
        min,
        max,
        true,
      );
  const axisValue = (value: number) => {
    if (!stacking) return formatValue(value);
    if (stacking === "percent") return `${formatValue(value)}%`;
    const raw = value * stackScale;
    if (Number.isFinite(raw)) return formatValue(raw);
    // Scientific text can represent an aggregate beyond MAX_VALUE without emitting Infinity.
    const scaleExponent = Math.floor(Math.log10(stackScale));
    const exponent = Math.floor(Math.log10(Math.abs(value)) + Math.log10(stackScale));
    const coefficient = value * (stackScale / 10 ** scaleExponent) * 10 ** (scaleExponent - exponent);
    return `${Number(coefficient.toPrecision(4))}e+${exponent}`;
  };
  const hasData =
    !!rows.length &&
    series.some((entry) => rows.some((_, position) => sampleAt(entry.data, position) !== undefined));
  const ticks = [
    ...new Set(
      Array.from(
        { length: 4 },
        (_, position) => bounds.min * (1 - position / 3) + bounds.max * (position / 3),
      ),
    ),
  ];
  const horizontal = orientation === "horizontal";
  const longest = horizontal
    ? rows.reduce((length, row) => Math.max(length, Array.from(row.label).length), 1)
    : ticks.reduce((length, value) => Math.max(length, Array.from(axisValue(value)).length), 1);
  const left = Math.min(width * 0.45, Math.max(fontSize * 2.5, longest * fontSize * 0.62 + fontSize));
  const right = Math.min(fontSize, width * 0.1),
    top = Math.min(fontSize, plotHeight * 0.1),
    bottom = Math.min(fontSize * 2.2, plotHeight * 0.3);
  const plotW = Math.max(1, width - left - right),
    plotH = Math.max(1, plotHeight - top - bottom);
  const widestTick =
    ticks.reduce((length, value) => Math.max(length, Array.from(axisValue(value)).length), 1) *
    fontSize *
    0.62;
  // Endpoint anchors consume a full label width; keep intermediate ticks only when they fit.
  const axisTicks =
    horizontal && ticks.length > 2 && plotW < widestTick * (ticks.length + 1)
      ? ticks.filter((_, position) => position === 0 || position === ticks.length - 1)
      : ticks;
  const tickLabelWidth = horizontal
    ? axisTicks.length <= 2
      ? plotW * 0.45
      : (plotW / Math.max(1, axisTicks.length - 1)) * 0.6
    : left - fontSize;
  const scalar = (value: number) =>
    horizontal
      ? left + chartRatio(value, bounds.min, bounds.max) * plotW
      : top + (1 - chartRatio(value, bounds.min, bounds.max)) * plotH;
  const zero = scalar(0),
    slot = (horizontal ? plotH : plotW) / Math.max(1, rows.length);
  const barSlot = (slot * 0.76) / (stacking ? 1 : Math.max(1, series.length)),
    thickness = Math.max(0.1, barSlot * 0.9);
  const choose = (position: number) => selected.set(rows[position]?.id ?? null);
  const pointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactive || !hasData || !node) return;
    const rect = node.getBoundingClientRect();
    const value = horizontal ? event.clientY - rect.top - top : event.clientX - rect.left - left;
    choose(Math.max(0, Math.min(rows.length - 1, Math.floor(value / slot))));
  };
  const keyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || !hasData) return;
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = rows.length - 1;
    else if (event.key === (horizontal ? "ArrowDown" : "ArrowRight"))
      next = active === null ? 0 : Math.min(rows.length - 1, active + 1);
    else if (event.key === (horizontal ? "ArrowUp" : "ArrowLeft"))
      next = active === null ? rows.length - 1 : Math.max(0, active - 1);
    else if (event.key === "Escape" && active !== null) {
      event.preventDefault();
      selected.set(null);
      return;
    } else return;
    event.preventDefault();
    choose(next);
  };
  const announcement =
    active === null
      ? ""
      : [
          rows[active]?.label,
          ...series.map((entry) => {
            const value = sampleAt(entry.data, active);
            return `${entry.label}: ${value === undefined ? "—" : `${formatValue(value)}${unit ? ` ${unit}` : ""}`}`;
          }),
        ].join(", ");
  const descriptionId = useId();
  const categoryTicks = [
    ...new Set(
      Array.from({ length: Math.min(rows.length, 5) }, (_, position) =>
        Math.round((position / Math.max(1, Math.min(rows.length, 5) - 1)) * (rows.length - 1)),
      ),
    ),
  ];
  return (
    <div
      {...rest}
      ref={ref}
      className={cx(
        stacking ? "rk-stacked-bar-chart rk-area-chart" : "rk-bar-chart rk-area-chart",
        className,
      )}
      data-rk-stacking={stacking}
      data-rk-orientation={orientation}
    >
      {!valid ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : (
        <>
          {showLegend && (
            <div className="rk-area-chart-header">
              <Legend
                className="rk-area-chart-legend"
                label={`${label} legend`}
                interactive={legendInteractive}
                hiddenSeries={visibility.current}
                onHiddenSeriesChange={visibility.set}
                items={all.map((entry) => {
                  const value = sampleAt(entry.data, preview);
                  return {
                    id: entry.id,
                    label: entry.label,
                    tone: entry.tone,
                    marker: "square" as const,
                    value: value === undefined ? "—" : `${formatValue(value)}${unit ? `\u00A0${unit}` : ""}`,
                  };
                })}
              />
              <span className="rk-area-chart-time">{preview === null ? "" : rows[preview]?.label}</span>
            </div>
          )}
          <span className="rk-sr-only" aria-live="polite">
            {announcement}
          </span>
          <span id={descriptionId} className="rk-sr-only">
            {hasData
              ? horizontal
                ? "Use Up and Down, Home and End to inspect categories"
                : "Use Left and Right, Home and End to inspect categories"
              : emptyLabel}
          </span>
          <div
            ref={dimensions.ref}
            className="rk-area-chart-plot"
            role="img"
            aria-label={label}
            aria-describedby={descriptionId}
            tabIndex={interactive && hasData ? 0 : undefined}
            style={{ height: `calc(${safeHeight}px * var(--rk-scale, 1))` }}
            onPointerMove={pointer}
            onPointerLeave={() => {
              if (interactive) selected.set(null);
            }}
            onBlur={() => {
              if (interactive) selected.set(null);
            }}
            onKeyDown={keyboard}
          >
            {!hasData && <span className="rk-chart-empty">{emptyLabel}</span>}
            <svg
              viewBox={`0 0 ${width} ${plotHeight}`}
              width={width}
              height={plotHeight}
              aria-hidden="true"
              data-rk-empty={!hasData || undefined}
            >
              {showGrid &&
                axisTicks.map((value, position) => {
                  const at = scalar(value),
                    text = axisValue(value);
                  return (
                    <g key={value}>
                      <line
                        x1={horizontal ? at : left}
                        x2={horizontal ? at : left + plotW}
                        y1={horizontal ? top : at}
                        y2={horizontal ? top + plotH : at}
                        className="rk-area-chart-grid-line"
                      />
                      <text
                        className="rk-chart-axis rk-area-chart-axis"
                        data-rk-value-tick=""
                        x={horizontal ? at : left - fontSize / 2}
                        y={horizontal ? plotHeight - fontSize * 0.3 : at + fontSize * 0.3}
                        textAnchor={
                          horizontal
                            ? position === 0
                              ? "start"
                              : position === axisTicks.length - 1
                                ? "end"
                                : "middle"
                            : "end"
                        }
                      >
                        <title>{text}</title>
                        {shortenAxisLabel(text, tickLabelWidth, fontSize)}
                      </text>
                    </g>
                  );
                })}
              {categoryTicks.map((position) => {
                const at = (horizontal ? top : left) + (position + 0.5) * slot,
                  text = rows[position]?.label ?? "";
                return (
                  <text
                    key={rows[position]?.id}
                    className="rk-chart-axis rk-area-chart-axis"
                    x={horizontal ? left - fontSize / 2 : at}
                    y={horizontal ? at + fontSize * 0.3 : plotHeight - fontSize * 0.3}
                    textAnchor={horizontal ? "end" : "middle"}
                  >
                    <title>{text}</title>
                    {shortenAxisLabel(text, horizontal ? left - fontSize : slot * 0.9, fontSize)}
                  </text>
                );
              })}
              <line
                className="rk-bar-baseline"
                x1={horizontal ? zero : left}
                x2={horizontal ? zero : left + plotW}
                y1={horizontal ? top : zero}
                y2={horizontal ? top + plotH : zero}
              />
              {active !== null && (
                <rect
                  className="rk-bar-selection"
                  x={horizontal ? left : left + active * slot}
                  y={horizontal ? top + active * slot : top}
                  width={horizontal ? plotW : slot}
                  height={horizontal ? slot : plotH}
                />
              )}
              {series.map((entry, seriesIndex) => (
                <g
                  key={entry.id}
                  className="rk-chart-tone"
                  data-rk-tone={entry.tone}
                  data-rk-series={entry.id}
                >
                  {rows.map((category, position) => {
                    const value = sampleAt(entry.data, position);
                    if (value === undefined) return null;
                    const segment = stacks[position]?.segments[seriesIndex];
                    const start = stacking ? scalar(segment?.start ?? 0) : zero;
                    const at = scalar(stacking ? (segment?.end ?? 0) : value),
                      across =
                        (horizontal ? top : left) +
                        position * slot +
                        slot * 0.12 +
                        (stacking ? 0 : seriesIndex * barSlot);
                    const title = `${category.label} — ${entry.label}: ${formatValue(value)}${unit ? ` ${unit}` : ""}`;
                    return value === 0 ? (
                      <line
                        key={category.id}
                        data-rk-category={category.id}
                        className="rk-bar-zero"
                        x1={horizontal ? start : across}
                        x2={horizontal ? start : across + thickness}
                        y1={horizontal ? across : start}
                        y2={horizontal ? across + thickness : start}
                      >
                        <title>{title}</title>
                      </line>
                    ) : (
                      <rect
                        key={category.id}
                        data-rk-category={category.id}
                        className="rk-bar"
                        x={horizontal ? Math.min(at, start) : across}
                        y={horizontal ? across : Math.min(at, start)}
                        width={horizontal ? Math.abs(at - start) : thickness}
                        height={horizontal ? thickness : Math.abs(at - start)}
                      >
                        <title>{title}</title>
                      </rect>
                    );
                  })}
                </g>
              ))}
            </svg>
          </div>
          {showDataTable && (
            <ChartDataTable
              label={dataTableLabel ?? `${label} data`}
              labels={rows.map((row) => row.label)}
              rowIds={rows.map((row) => row.id)}
              count={rows.length}
              series={series}
              formatValue={formatValue}
              unit={unit}
            />
          )}
        </>
      )}
    </div>
  );
}

export function BarChart(props: BarChartProps) {
  return <CategoryChart {...props} />;
}
