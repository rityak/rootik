import { type HTMLAttributes, type Ref, useId } from "react";
import { cx } from "../lib/cx";
import { buildBezierArea, buildBezierLine, computeBounds, mapSeriesToPoints } from "./path";

export type TelemetryTone = "accent" | "info" | "success" | "warning" | "danger" | "secondary" | "tertiary";

export interface SparklineProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly data: readonly number[];
  readonly tone?: TelemetryTone;
  /** Internal SVG coordinate width (defaults to `92`) */
  readonly width?: number;
  /** Internal SVG coordinate height (defaults to `24`) */
  readonly height?: number;
  readonly strokeWidth?: number;
  readonly fill?: boolean;
  /** Renders a live `<circle>` beacon dot on the latest data point */
  readonly beacon?: boolean;
  readonly min?: number;
  readonly max?: number;
  /** Accessible label; when omitted, the sparkline is treated as decorative (`aria-hidden="true"`) */
  readonly label?: string;
}

export function Sparkline({
  ref,
  data,
  tone = "accent",
  width = 92,
  height = 24,
  strokeWidth = 1.6,
  fill = true,
  beacon = true,
  min,
  max,
  label,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: SparklineProps) {
  const resolvedLabel = label ?? ariaLabel;
  const isLabeled = Boolean(resolvedLabel || ariaLabelledBy);
  const gradId = useId();
  const bounds = computeBounds([data], min, max);
  const pad = Math.max(3, Math.ceil(strokeWidth) + 1);
  const points = mapSeriesToPoints(data, {
    width,
    height,
    padLeft: 2,
    padRight: beacon ? pad + 1 : 2,
    padTop: pad,
    padBottom: 2,
    min: bounds.min,
    max: bounds.max,
  });

  const linePath = buildBezierLine(points);
  const areaPath = fill ? buildBezierArea(points, height - 1) : "";
  const last = points[points.length - 1];

  const svg = (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true">
      {fill && areaPath ? (
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.26" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
      ) : null}
      {fill && areaPath ? <path className="rk-sparkline-area" d={areaPath} fill={`url(#${gradId})`} /> : null}
      {linePath ? (
        <path
          className="rk-sparkline-line"
          d={linePath}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      {beacon && last ? (
        <circle className="rk-sparkline-beacon" cx={last.x} cy={last.y} r="2.2" fill="currentColor" />
      ) : null}
    </svg>
  );

  if (isLabeled) {
    return (
      <span
        ref={ref}
        role="img"
        aria-label={resolvedLabel}
        aria-labelledby={ariaLabelledBy}
        className={cx("rk-sparkline", className)}
        data-rk-tone={tone === "accent" ? undefined : tone}
        style={{ width, height, ...style }}
        {...rest}
      >
        {svg}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cx("rk-sparkline", className)}
      data-rk-tone={tone === "accent" ? undefined : tone}
      style={{ width, height, ...style }}
      {...rest}
    >
      {svg}
    </span>
  );
}
