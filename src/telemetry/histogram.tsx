import { type HTMLAttributes, type KeyboardEvent, type PointerEvent, type Ref, useId, useMemo } from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { useChartDimensions } from "./chart-dimensions";
import { chartRatio } from "./chart-model";
import { finiteNumeric, type HistogramBin, histogramBins } from "./histogram-model";
import { NumericAxes, numericLayout, numericTicks, numericTickText } from "./numeric-chart";
import type { TelemetryTone } from "./sparkline";

export interface HistogramProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly data: readonly (number | null)[];
  readonly binCount?: number;
  /** Complete finite, strictly increasing edges; takes precedence over binCount. */
  readonly binEdges?: readonly number[];
  readonly activeId?: string | null;
  readonly defaultActiveId?: string | null;
  readonly onActiveIdChange?: (id: string | null) => void;
  readonly interactive?: boolean;
  readonly height?: number;
  readonly label?: string;
  readonly tone?: TelemetryTone;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly formatCount?: (value: number) => string;
  readonly showGrid?: boolean;
  readonly showDataTable?: boolean;
  readonly dataTableLabel?: string;
  readonly sampleTableLabel?: string;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}

export function Histogram({
  ref,
  data,
  binCount = 10,
  binEdges,
  activeId,
  defaultActiveId = null,
  onActiveIdChange,
  interactive = true,
  height = 220,
  label = "Histogram",
  tone = "accent",
  unit,
  formatValue = String,
  formatCount = String,
  showGrid = true,
  showDataTable = true,
  dataTableLabel,
  sampleTableLabel,
  emptyLabel = "No data",
  invalidDataLabel = "Bin edges must contain at least two finite strictly increasing values",
  className,
  ...rest
}: HistogramProps) {
  const model = useMemo(() => histogramBins(data, binCount, binEdges), [data, binCount, binEdges]);
  const selected = useControllableState(activeId, defaultActiveId, onActiveIdChange);
  const active = model.bins.find((bin) => bin.id === selected.current);
  const hasData = model.included > 0;
  const safeHeight = Number.isFinite(height) ? Math.max(100, height) : 220;
  const dimensions = useChartDimensions(safeHeight),
    { width, height: plotHeight, fontSize, node } = dimensions;
  const descriptionId = useId();
  const min = model.bins[0]?.from ?? 0,
    max = model.bins.at(-1)?.to ?? 1;
  const largest = model.bins.reduce((count, bin) => Math.max(count, bin.count), 1);
  const yTicks = [...new Set([0, Math.ceil(largest / 3), Math.ceil((largest * 2) / 3), largest])];
  const box = numericLayout(width, plotHeight, fontSize, yTicks.map(formatCount), showGrid);
  const xAt = (value: number) => box.left + chartRatio(value, min, max) * box.width;
  const yAt = (value: number) => box.top + (1 - chartRatio(value, 0, largest)) * box.height;
  const quantity = (value: number) => `${formatValue(value)}${unit ? ` ${unit}` : ""}`;
  const binLabel = (bin: HistogramBin) =>
    model.singleton
      ? `[${quantity(bin.from)}]`
      : `[${quantity(bin.from)}, ${quantity(bin.to)}${bin.closed ? "]" : ")"}`;
  const announcement = active ? `${binLabel(active)}: ${formatCount(active.count)}` : "";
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
    const position = model.bins.findIndex((bin) => bin.id === active?.id);
    let next: number;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = model.bins.length - 1;
    else if (event.key === "ArrowRight") next = Math.min(model.bins.length - 1, position + 1);
    else if (event.key === "ArrowLeft")
      next = position < 0 ? model.bins.length - 1 : Math.max(0, position - 1);
    else if (event.key === "Escape") {
      event.preventDefault();
      selected.set(null);
      return;
    } else return;
    event.preventDefault();
    selected.set(model.bins[next]?.id ?? null);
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
    const bin = model.singleton
      ? Math.abs(x - xAt(min)) <= 12
        ? model.bins[0]
        : undefined
      : model.bins.find((bin) => x >= xAt(bin.from) && (x < xAt(bin.to) || (bin.closed && x <= xAt(bin.to))));
    selected.set(bin?.id ?? null);
  };
  return (
    <div {...rest} ref={ref} className={cx("rk-histogram rk-numeric-chart", className)}>
      {!model.valid ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : (
        <>
          <div className="rk-numeric-hud">
            {announcement || `${formatCount(model.included)} samples in ${model.bins.length} bins`}
          </div>
          <span className="rk-sr-only" aria-live="polite">
            {announcement}
          </span>
          <span className="rk-sr-only" id={descriptionId}>
            {hasData ? "Use Left and Right, Home and End to inspect bins" : emptyLabel}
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
              {showGrid && (
                <NumericAxes
                  xTicks={numericTicks(min, max)}
                  yTicks={yTicks}
                  xAt={xAt}
                  yAt={yAt}
                  formatX={(value) => `${numericTickText(value, formatValue)}${unit ? ` ${unit}` : ""}`}
                  formatY={formatCount}
                  box={box}
                  fontSize={fontSize}
                />
              )}
              <g className="rk-chart-tone" data-rk-tone={tone}>
                {model.bins.map((bin) => {
                  const from = xAt(bin.from),
                    to = xAt(bin.to),
                    top = yAt(bin.count),
                    bottom = yAt(0);
                  const props = {
                    "data-rk-bin": bin.id,
                    "data-rk-from": bin.from,
                    "data-rk-to": bin.to,
                    "data-rk-count": bin.count,
                    "data-rk-active": bin.id === active?.id || undefined,
                  };
                  const title = `${binLabel(bin)}: ${formatCount(bin.count)}`;
                  return model.singleton ? (
                    <line
                      key={bin.id}
                      {...props}
                      className="rk-histogram-bin rk-histogram-impulse"
                      x1={from}
                      x2={from}
                      y1={top}
                      y2={bottom}
                    >
                      <title>{title}</title>
                    </line>
                  ) : bin.count === 0 ? (
                    <line
                      key={bin.id}
                      {...props}
                      className="rk-histogram-bin rk-histogram-zero"
                      x1={from}
                      x2={to}
                      y1={bottom}
                      y2={bottom}
                    >
                      <title>{title}</title>
                    </line>
                  ) : (
                    <rect
                      key={bin.id}
                      {...props}
                      className="rk-histogram-bin"
                      x={from}
                      y={top}
                      width={Math.max(0, to - from)}
                      height={Math.max(0, bottom - top)}
                    >
                      <title>{title}</title>
                    </rect>
                  );
                })}
              </g>
              {active && (
                <rect
                  className="rk-numeric-selection"
                  x={model.singleton ? xAt(min) - 3 : xAt(active.from)}
                  y={box.top}
                  width={model.singleton ? 6 : Math.max(0, xAt(active.to) - xAt(active.from))}
                  height={box.height}
                />
              )}
            </svg>
          </div>
          {showDataTable && (
            <div className="rk-sr-only">
              <table>
                <caption>{dataTableLabel ?? `${label} bins`}</caption>
                <thead>
                  <tr>
                    <th scope="col">Interval</th>
                    <th scope="col">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {model.bins.map((bin) => (
                    <tr key={bin.id}>
                      <th scope="row">{binLabel(bin)}</th>
                      <td>{formatCount(bin.count)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <table>
                <caption>{sampleTableLabel ?? `${label} samples`}</caption>
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Value{unit ? ` (${unit})` : ""}</th>
                    <th scope="col">Interval</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: data.length }, (_, position) => position).map((index) => {
                    const value = data[index],
                      binIndex = model.sampleBins[index],
                      bin = binIndex === null || binIndex === undefined ? undefined : model.bins[binIndex];
                    return (
                      <tr key={index}>
                        <th scope="row">{index + 1}</th>
                        <td>{finiteNumeric(value) ? formatValue(value) : "—"}</td>
                        <td>{bin ? binLabel(bin) : finiteNumeric(value) ? "Outside domain" : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
