import type { CSSProperties, HTMLAttributes, Ref } from "react";
import { uniqueIds } from "../data/table-model";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { chartBounds, chartRatio, formatChartValue } from "./chart-model";
import type { TelemetryTone } from "./sparkline";
export interface BarsListItem {
  readonly id: string;
  readonly label: string;
  readonly value: number | null;
  readonly description?: string;
  readonly tone?: TelemetryTone;
  readonly disabled?: boolean;
}
export interface BarsListProps extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
  readonly ref?: Ref<HTMLUListElement>;
  readonly items: readonly BarsListItem[];
  readonly label?: string;
  readonly sort?: "none" | "ascending" | "descending";
  readonly min?: number;
  readonly max?: number;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly onItemActivate?: (id: string) => void;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}
export function BarsList({
  ref,
  items,
  label = "Ranked values",
  sort = "none",
  min,
  max,
  unit,
  formatValue = formatChartValue,
  onItemActivate,
  emptyLabel = "No data",
  invalidDataLabel = "Item IDs must be unique",
  className,
  ...rest
}: BarsListProps) {
  const valid = uniqueIds(items.map((item) => item.id));
  const rows = valid
    ? items.map((item, position) => ({
        ...item,
        position,
        finite: typeof item.value === "number" && Number.isFinite(item.value),
      }))
    : [];
  if (sort !== "none")
    rows.sort((a, b) =>
      !a.finite
        ? b.finite
          ? 1
          : a.position - b.position
        : !b.finite
          ? -1
          : (sort === "ascending" ? 1 : -1) *
              ((a.value ?? 0) > (b.value ?? 0) ? 1 : (a.value ?? 0) < (b.value ?? 0) ? -1 : 0) ||
            a.position - b.position,
    );
  const bounds = chartBounds([rows.map((item) => item.value)], min, max, true);
  const zero = chartRatio(0, bounds.min, bounds.max) * 100;
  return (
    <ul
      {...rest}
      ref={ref}
      className={cx("rk-bars-list", className)}
      aria-label={rest["aria-label"] ?? label}
    >
      {!valid ? (
        <li>
          <Callout role="alert" tone="danger">
            {invalidDataLabel}
          </Callout>
        </li>
      ) : !rows.length ? (
        <li className="rk-chart-empty-inline">{emptyLabel}</li>
      ) : (
        rows.map((item) => {
          const at = item.finite ? chartRatio(item.value ?? 0, bounds.min, bounds.max) * 100 : zero;
          const value = item.finite ? `${formatValue(item.value ?? 0)}${unit ? `\u00A0${unit}` : ""}` : "—";
          const content = (
            <>
              <span className="rk-bars-copy">
                <span className="rk-bars-label">{item.label}</span>
                {item.description && <span className="rk-bars-description">{item.description}</span>}
              </span>
              <span className="rk-bars-value">{value}</span>
              <span className="rk-bars-track" aria-hidden="true">
                <span className="rk-bars-origin" />
                {item.finite && (
                  <span className="rk-bars-fill" data-rk-zero={item.value === 0 || undefined} />
                )}
              </span>
            </>
          );
          return (
            <li
              key={item.id}
              className="rk-chart-tone"
              data-rk-item={item.id}
              data-rk-tone={item.tone ?? "accent"}
              style={
                {
                  "--rk-bars-zero": `${zero}%`,
                  "--rk-bars-start": `${Math.min(at, zero)}%`,
                  "--rk-bars-size": `${Math.abs(at - zero)}%`,
                } as CSSProperties
              }
            >
              {onItemActivate ? (
                <button
                  type="button"
                  className="rk-bars-row"
                  disabled={item.disabled}
                  onClick={() => onItemActivate(item.id)}
                >
                  {content}
                </button>
              ) : (
                <div className="rk-bars-row">{content}</div>
              )}
            </li>
          );
        })
      )}
    </ul>
  );
}
