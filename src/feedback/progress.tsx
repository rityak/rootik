import type { HTMLAttributes, ProgressHTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";
import { type FeedbackTone, progressRange } from "./range";

export interface ProgressProps
  extends Omit<ProgressHTMLAttributes<HTMLProgressElement>, "value" | "max" | "children"> {
  readonly ref?: Ref<HTMLProgressElement>;
  readonly value?: number | null;
  readonly max?: number;
  readonly label?: string;
  readonly tone?: FeedbackTone;
}

export function Progress({
  ref,
  value,
  max,
  label,
  tone = "accent",
  className,
  style,
  ...rest
}: ProgressProps) {
  const range = progressRange(value, max);
  return (
    <div className={cx("rk-progress rk-feedback-tone", className)} style={style} data-rk-tone={tone}>
      <progress
        ref={ref}
        className="rk-sr-only"
        aria-label={label}
        max={range.max}
        value={range.indeterminate ? undefined : range.value}
        {...rest}
      />
      <span className="rk-feedback-track" aria-hidden="true">
        <span
          className={cx(
            "rk-feedback-fill",
            range.indeterminate && "rk-progress-indeterminate rk-feedback-animated",
          )}
          style={{ width: range.indeterminate ? "35%" : `${range.ratio * 100}%` }}
        />
      </span>
    </div>
  );
}

export interface ProgressRingProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value?: number | null;
  readonly max?: number;
  readonly label?: string;
  readonly tone?: FeedbackTone;
  readonly children?: ReactNode;
}

export function ProgressRing({
  ref,
  value,
  max,
  label,
  tone = "accent",
  children,
  className,
  ...rest
}: ProgressRingProps) {
  const range = progressRange(value, max);
  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={range.max}
      aria-valuenow={range.indeterminate ? undefined : range.value}
      className={cx("rk-progress-ring rk-feedback-tone", className)}
      data-rk-tone={tone}
      {...rest}
    >
      <svg
        viewBox="0 0 40 40"
        aria-hidden="true"
        className={range.indeterminate ? "rk-ring-indeterminate rk-feedback-animated" : undefined}
      >
        <circle className="rk-ring-track" cx="20" cy="20" r="17" />
        <circle
          className="rk-ring-fill"
          cx="20"
          cy="20"
          r="17"
          pathLength="100"
          strokeDasharray={`${range.indeterminate ? 25 : range.ratio * 100} 100`}
          transform="rotate(-90 20 20)"
        />
      </svg>
      {children ? (
        <span className="rk-ring-content" aria-hidden="true">
          {children}
        </span>
      ) : null}
    </div>
  );
}
