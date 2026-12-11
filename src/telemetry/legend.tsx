import { type FieldsetHTMLAttributes, type ReactNode, type Ref, useId } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { chartTone } from "./chart-model";
import type { TelemetryTone } from "./sparkline";
export interface LegendItem {
  readonly id: string;
  readonly label: string;
  readonly value?: ReactNode;
  readonly tone?: TelemetryTone;
  readonly dashed?: boolean;
  readonly marker?: "line" | "square" | "dot";
  readonly disabled?: boolean;
}
export interface LegendProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "children" | "role"> {
  readonly ref?: Ref<HTMLFieldSetElement>;
  readonly items: readonly LegendItem[];
  readonly label?: string;
  readonly interactive?: boolean;
  readonly hiddenSeries?: readonly string[];
  readonly defaultHiddenSeries?: readonly string[];
  readonly onHiddenSeriesChange?: (hidden: readonly string[]) => void;
  readonly invalidDataLabel?: string;
}
export function Legend({
  ref,
  items,
  label = "Chart legend",
  interactive = false,
  hiddenSeries,
  defaultHiddenSeries = [],
  onHiddenSeriesChange,
  invalidDataLabel = "Legend IDs must be unique",
  className,
  ...rest
}: LegendProps) {
  const state = useControllableState(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange);
  const hidden = [...new Set(state.current)];
  const baseId = useId();
  if (!items.length) return null;
  return (
    <fieldset
      {...rest}
      ref={ref}
      className={cx("rk-chart-legend", className)}
      aria-label={rest["aria-label"] ?? label}
    >
      <legend className="rk-sr-only">{label}</legend>
      {!uniqueIds(items.map((item) => item.id)) ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : (
        <ul className="rk-chart-legend-list">
          {items.map((item, index) => {
            const off = hidden.includes(item.id),
              hasValue = item.value !== null && item.value !== undefined && item.value !== false;
            const props = {
              className: "rk-chart-legend-item rk-area-chart-legend-item",
              "data-rk-tone": item.tone ?? chartTone(index),
              "data-rk-hidden": off || undefined,
              "data-rk-series-idx": index,
              "data-rk-dashed": item.dashed ? "true" : undefined,
            };
            const content = (
              <>
                <span
                  className="rk-chart-swatch rk-area-chart-swatch"
                  data-rk-marker={item.marker ?? "line"}
                  aria-hidden="true"
                />
                <span className="rk-area-chart-series-name">{item.label}</span>
                {hasValue && (
                  <span id={`${baseId}-value-${index}`} className="rk-area-chart-series-val">
                    {typeof item.value === "number" && !Number.isFinite(item.value) ? "—" : item.value}
                  </span>
                )}
              </>
            );
            return interactive ? (
              <li key={item.id} className="rk-chart-legend-entry">
                <button
                  {...props}
                  type="button"
                  key={item.id}
                  aria-label={item.label}
                  aria-describedby={hasValue ? `${baseId}-value-${index}` : undefined}
                  aria-pressed={!off}
                  disabled={item.disabled}
                  onClick={() =>
                    state.set(off ? hidden.filter((id) => id !== item.id) : [...hidden, item.id])
                  }
                >
                  {content}
                </button>
              </li>
            ) : (
              <li {...props} key={item.id}>
                {content}
              </li>
            );
          })}
        </ul>
      )}
    </fieldset>
  );
}
