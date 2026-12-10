import { type HTMLAttributes, type Ref, useId } from "react";
import { cx } from "../lib/cx";
import { formatChartValue } from "./chart-model";
import type { TelemetryTone } from "./sparkline";
import { gaugePoint, targetScale, targetText } from "./target-model";

export interface GaugeProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value: number | null;
  readonly min?: number;
  readonly max?: number;
  readonly target?: number | null;
  readonly label?: string;
  readonly unit?: string;
  readonly formatValue?: (value: number) => string;
  readonly tone?: TelemetryTone;
  readonly targetLabel?: string;
  readonly missingLabel?: string;
  readonly showDataTable?: boolean;
  readonly dataTableLabel?: string;
}

export function Gauge({
  ref,
  value,
  min = 0,
  max = 100,
  target,
  label = "Gauge",
  unit,
  formatValue = formatChartValue,
  tone = "accent",
  targetLabel = "Target",
  missingLabel = "—",
  showDataTable = true,
  dataTableLabel,
  className,
  ...rest
}: GaugeProps) {
  const scale = targetScale(value, min, max, target),
    descriptionId = useId(),
    valueText = targetText(value, formatValue, unit, missingLabel),
    targetValueText = targetText(target, formatValue, unit, missingLabel);
  const needle = scale.ratio === undefined ? undefined : gaugePoint(scale.ratio, 85),
    targetStart = scale.targetRatio === undefined ? undefined : gaugePoint(scale.targetRatio, 90),
    targetEnd = scale.targetRatio === undefined ? undefined : gaugePoint(scale.targetRatio, 110);
  const visual = (
    <svg viewBox="0 0 240 135" aria-hidden="true">
      <path className="rk-gauge-track" d="M 20 120 A 100 100 0 0 1 220 120" />
      {needle && (
        <g className="rk-chart-tone" data-rk-tone={tone}>
          <line className="rk-gauge-needle" x1="120" y1="120" x2={needle.x} y2={needle.y} />
          <circle className="rk-gauge-pivot" cx="120" cy="120" r="4" />
        </g>
      )}
      {targetStart && targetEnd && (
        <line
          className="rk-target-marker"
          data-rk-clamped={scale.targetClamped || undefined}
          x1={targetStart.x}
          y1={targetStart.y}
          x2={targetEnd.x}
          y2={targetEnd.y}
        >
          <title>{`${targetLabel}: ${targetValueText}`}</title>
        </line>
      )}
    </svg>
  );
  return (
    <div {...rest} ref={ref} className={cx("rk-gauge rk-target-chart", className)}>
      <div className="rk-target-summary" id={descriptionId}>
        <span className="rk-target-value">{valueText}</span>
        {target !== undefined && (
          <span className="rk-target-goal">
            {targetLabel}: {targetValueText}
          </span>
        )}
      </div>
      <div
        className="rk-gauge-plot rk-target-plot"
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
      {showDataTable && (
        <div className="rk-sr-only">
          <table>
            <caption>{dataTableLabel ?? `${label} data`}</caption>
            <thead>
              <tr>
                <th scope="col">Measurement</th>
                <th scope="col">Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Value</th>
                <td>{valueText}</td>
              </tr>
              {target !== undefined && (
                <tr>
                  <th scope="row">{targetLabel}</th>
                  <td>{targetValueText}</td>
                </tr>
              )}
              <tr>
                <th scope="row">Minimum</th>
                <td>{targetText(scale.min, formatValue, unit, missingLabel)}</td>
              </tr>
              <tr>
                <th scope="row">Maximum</th>
                <td>{targetText(scale.max, formatValue, unit, missingLabel)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
