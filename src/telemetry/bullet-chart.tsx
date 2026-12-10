import { type HTMLAttributes, type Ref, useId } from "react";
import { uniqueIds } from "../data/table-model";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { chartRatio, chartTone, formatChartValue } from "./chart-model";
import { Legend } from "./legend";
import type { TelemetryTone } from "./sparkline";
import { finiteTarget, targetScale, targetText } from "./target-model";

export interface BulletChartRange {
  readonly id: string;
  readonly label: string;
  readonly from: number;
  readonly to: number;
  readonly tone?: TelemetryTone;
}

export interface BulletChartProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value: number | null;
  readonly min?: number;
  readonly max?: number;
  readonly target?: number | null;
  readonly ranges?: readonly BulletChartRange[];
  readonly showRangeLegend?: boolean;
  readonly label?: string;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly tone?: TelemetryTone;
  readonly targetLabel?: string;
  readonly missingLabel?: string;
  readonly showDataTable?: boolean;
  readonly dataTableLabel?: string;
  readonly invalidDataLabel?: string;
}

export function BulletChart({
  ref,
  value,
  min = 0,
  max = 100,
  target,
  ranges = [],
  showRangeLegend = true,
  label = "Bullet chart",
  unit,
  formatValue = formatChartValue,
  tone = "accent",
  targetLabel = "Target",
  missingLabel = "—",
  showDataTable = true,
  dataTableLabel,
  invalidDataLabel = "Range IDs must be unique",
  className,
  ...rest
}: BulletChartProps) {
  const scale = targetScale(value, min, max, target),
    valueText = targetText(value, formatValue, unit, missingLabel),
    targetValueText = targetText(target, formatValue, unit, missingLabel),
    descriptionId = useId();
  const valid = uniqueIds(ranges.map((range) => range.id));
  const at = (entry: number) => 4 + chartRatio(entry, scale.min, scale.max) * 392;
  const origin = at(0),
    valueAt = scale.ratio === undefined ? undefined : 4 + scale.ratio * 392,
    targetAt = scale.targetRatio === undefined ? undefined : 4 + scale.targetRatio * 392;
  const visual = (
    <svg viewBox="0 0 400 48" aria-hidden="true">
      <rect className="rk-target-track" x="4" y="10" width="392" height="28" />
      {ranges.map((range, index) => {
        if (!finiteTarget(range.from) || !finiteTarget(range.to)) return null;
        const from = at(range.from),
          to = at(range.to);
        return (
          <rect
            key={range.id}
            className="rk-target-range rk-chart-tone"
            data-rk-range={range.id}
            data-rk-tone={range.tone ?? chartTone(index)}
            x={Math.min(from, to)}
            y="10"
            width={Math.abs(to - from)}
            height="28"
          >
            <title>{`${range.label}: ${targetText(range.from, formatValue, unit, missingLabel)} – ${targetText(range.to, formatValue, unit, missingLabel)}`}</title>
          </rect>
        );
      })}
      {valueAt !== undefined && (
        <rect
          className="rk-target-measure rk-chart-tone"
          data-rk-tone={tone}
          data-rk-zero={value === 0 || undefined}
          x={Math.min(origin, valueAt)}
          y="18"
          width={Math.max(1, Math.abs(valueAt - origin))}
          height="12"
        >
          <title>{valueText}</title>
        </rect>
      )}
      {targetAt !== undefined && (
        <line
          className="rk-target-marker"
          data-rk-clamped={scale.targetClamped || undefined}
          x1={targetAt}
          x2={targetAt}
          y1="4"
          y2="44"
        >
          <title>{`${targetLabel}: ${targetValueText}`}</title>
        </line>
      )}
    </svg>
  );
  return (
    <div {...rest} ref={ref} className={cx("rk-bullet-chart rk-target-chart", className)}>
      {!valid ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : (
        <>
          <div className="rk-target-summary" id={descriptionId}>
            <span className="rk-target-value">{valueText}</span>
            {target !== undefined && (
              <span className="rk-target-goal">
                {targetLabel}: {targetValueText}
              </span>
            )}
          </div>
          <div
            className="rk-target-plot"
            role="img"
            aria-label={label}
            aria-describedby={descriptionId}
            data-rk-missing={!scale.hasValue || undefined}
            data-rk-clamped={scale.clamped || undefined}
          >
            {visual}
          </div>
          {scale.hasValue && (
            <div className="rk-sr-only">
              <meter
                min={scale.min}
                max={scale.max}
                value={scale.value}
                aria-label={`${label} measurement`}
                aria-valuetext={valueText}
              >
                {valueText}
              </meter>
            </div>
          )}
          <div className="rk-target-axis" aria-hidden="true">
            <span>{targetText(scale.min, formatValue, unit, missingLabel)}</span>
            <span>{targetText(scale.max, formatValue, unit, missingLabel)}</span>
          </div>
          {showRangeLegend && ranges.length > 0 && (
            <Legend
              label={`${label} ranges`}
              items={ranges.map((range, index) => ({
                id: range.id,
                label: range.label,
                tone: range.tone ?? chartTone(index),
                marker: "square" as const,
                value: `${targetText(range.from, formatValue, unit, missingLabel)} – ${targetText(range.to, formatValue, unit, missingLabel)}`,
              }))}
            />
          )}
          {showDataTable && (
            <div className="rk-sr-only">
              <table>
                <caption>{dataTableLabel ?? `${label} data`}</caption>
                <thead>
                  <tr>
                    <th scope="col">Measurement</th>
                    <th scope="col">Value</th>
                    <th scope="col">Range end</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Value</th>
                    <td>{valueText}</td>
                    <td />
                  </tr>
                  {target !== undefined && (
                    <tr>
                      <th scope="row">{targetLabel}</th>
                      <td>{targetValueText}</td>
                      <td />
                    </tr>
                  )}
                  <tr>
                    <th scope="row">Scale</th>
                    <td>{targetText(scale.min, formatValue, unit, missingLabel)}</td>
                    <td>{targetText(scale.max, formatValue, unit, missingLabel)}</td>
                  </tr>
                  {ranges.map((range) => (
                    <tr key={range.id}>
                      <th scope="row">{range.label}</th>
                      <td>{targetText(range.from, formatValue, unit, missingLabel)}</td>
                      <td>{targetText(range.to, formatValue, unit, missingLabel)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
