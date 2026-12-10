import { type HTMLAttributes, type Ref, useId, useMemo } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { ChartDataTable } from "./chart-data-table";
import { chartTone, formatChartValue } from "./chart-model";
import {
  type CompositionChartItem,
  compositionAllocation,
  compositionInteger,
  compositionRingPath,
  compositionSample,
  compositionShares,
} from "./composition-model";
import { Legend } from "./legend";

export type { CompositionChartItem } from "./composition-model";

export interface CompositionChartProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly items: readonly CompositionChartItem[];
  readonly label?: string;
  readonly height?: number;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly showLegend?: boolean;
  readonly legendInteractive?: boolean;
  readonly hiddenSeries?: readonly string[];
  readonly defaultHiddenSeries?: readonly string[];
  readonly onHiddenSeriesChange?: (hidden: readonly string[]) => void;
  readonly showDataTable?: boolean;
  readonly dataTableLabel?: string;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}

interface CompositionRendererProps extends CompositionChartProps {
  readonly kind: "donut" | "waffle";
  readonly thickness?: number;
  readonly cells?: number;
  readonly columns?: number;
}

/** Private renderer keeps visibility, raw values, and palette aligned across both views. */
export function CompositionChart({
  ref,
  items,
  kind,
  thickness = 20,
  cells = 100,
  columns = 10,
  label = kind === "donut" ? "Donut chart" : "Waffle chart",
  height = 220,
  unit,
  formatValue = formatChartValue,
  showLegend = true,
  legendInteractive = false,
  hiddenSeries,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  showDataTable = true,
  dataTableLabel,
  emptyLabel = "No data",
  invalidDataLabel = "Item IDs must be unique",
  className,
  ...rest
}: CompositionRendererProps) {
  const valid = uniqueIds(items.map((item) => item.id));
  const all = useMemo(
    () =>
      (valid ? items : []).map((item, index) => ({
        ...item,
        tone: item.tone ?? chartTone(index),
        sample: compositionSample(item.value),
      })),
    [items, valid],
  );
  const visibility = useControllableState(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange);
  const visible = all.filter((item) => !visibility.current.includes(item.id));
  const shares = compositionShares(visible);
  const hasData = shares.some((share) => share > 0);
  const count = compositionInteger(cells, 100, 1000);
  const columnCount = Math.min(count, compositionInteger(columns, 10, 50));
  const rows = Math.ceil(count / columnCount);
  const allocation = compositionAllocation(shares, count);
  const owners = allocation.flatMap((quantity, index) => Array.from({ length: quantity }, () => index));
  const safeThickness = Number.isFinite(thickness) ? Math.max(1, Math.min(47, thickness)) : 20;
  const safeHeight = Number.isFinite(height) ? Math.max(80, height) : 220;
  const descriptionId = useId();
  let cursor = 0;
  const lastPositive = shares.findLastIndex((share) => share > 0);
  const paths = shares.map((share, index) => {
    const start = cursor;
    if (share > 0) cursor = index === lastPositive ? 1 : Math.min(1, cursor + share);
    return compositionRingPath(start, cursor, safeThickness);
  });
  const quantity = (value: number | undefined) =>
    value === undefined ? "—" : `${formatValue(value)}${unit ? `\u00A0${unit}` : ""}`;

  return (
    <div {...rest} ref={ref} className={cx("rk-composition-chart", `rk-${kind}-chart`, className)}>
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
              items={all.map((item) => ({
                id: item.id,
                label: item.label,
                tone: item.tone,
                marker: "square" as const,
                value: quantity(item.sample),
              }))}
            />
          )}
          <span id={descriptionId} className="rk-sr-only">
            {hasData ? "Proportional composition of nonnegative quantities" : emptyLabel}
          </span>
          <div
            className="rk-composition-plot"
            role="img"
            aria-label={label}
            aria-describedby={descriptionId}
            data-rk-empty={!hasData || undefined}
            style={{ height: `calc(${safeHeight}px * var(--rk-scale, 1))` }}
          >
            {kind === "donut" ? (
              <svg viewBox="0 0 100 100" width="100" height="100" aria-hidden="true">
                <circle
                  className="rk-donut-track"
                  cx="50"
                  cy="50"
                  r={48 - safeThickness / 2}
                  strokeWidth={safeThickness}
                />
                {visible.map((item, index) => {
                  const path = paths[index];
                  return path ? (
                    <path
                      key={item.id}
                      className="rk-donut-segment rk-chart-tone"
                      data-rk-item={item.id}
                      data-rk-tone={item.tone}
                      data-rk-share={shares[index]}
                      d={path}
                      fillRule="evenodd"
                    >
                      <title>{`${item.label}: ${quantity(item.sample)}`}</title>
                    </path>
                  ) : null;
                })}
              </svg>
            ) : (
              <svg
                viewBox={`0 0 ${columnCount * 12 - 2} ${rows * 12 - 2}`}
                width={columnCount * 12 - 2}
                height={rows * 12 - 2}
                aria-hidden="true"
              >
                {Array.from({ length: hasData ? count : 0 }, (_, position) => position).map((position) => {
                  const owner = owners[position];
                  const item = owner === undefined ? undefined : visible[owner];
                  return (
                    <rect
                      key={position}
                      className={cx("rk-waffle-cell", item && "rk-chart-tone")}
                      data-rk-item={item?.id}
                      data-rk-tone={item?.tone}
                      data-rk-cell={position}
                      x={(position % columnCount) * 12}
                      y={Math.floor(position / columnCount) * 12}
                      width="10"
                      height="10"
                    >
                      {item && <title>{`${item.label}: ${quantity(item.sample)}`}</title>}
                    </rect>
                  );
                })}
              </svg>
            )}
            {!hasData && <span className="rk-composition-empty">{emptyLabel}</span>}
          </div>
          {showDataTable && (
            <ChartDataTable
              label={dataTableLabel ?? `${label} data`}
              labels={visible.map((item) => item.label)}
              rowIds={visible.map((item) => item.id)}
              count={visible.length}
              series={[{ id: "quantity", label: "Value", data: visible.map((item) => item.sample) }]}
              formatValue={formatValue}
              unit={unit}
            />
          )}
        </>
      )}
    </div>
  );
}
