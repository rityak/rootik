import type { HTMLAttributes, Ref } from "react";
import { cx, type RkStyle } from "../lib/cx";

export type ProportionTone =
  | "accent"
  | "secondary"
  | "tertiary"
  | "success"
  | "info"
  | "warning"
  | "danger"
  | "muted";

export interface ProportionSegment {
  readonly id: string;
  readonly value: number;
  readonly tone: ProportionTone;
  readonly label?: string;
}

export interface ProportionBarProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly segments: readonly ProportionSegment[];
  readonly size?: "xs" | "sm" | "md";
  /** Explicit CSS width (e.g. "100%", 48) — defaults to compact ~34px Portmaster micro-bar */
  readonly width?: number | string;
  readonly label?: string;
}

export function ProportionBar({
  ref,
  segments,
  size = "xs",
  width,
  label,
  className,
  style,
  ...rest
}: ProportionBarProps) {
  const positive = segments.filter((seg) => seg.value > 0);
  const total = positive.reduce((sum, seg) => sum + seg.value, 0);

  const cssWidth = width !== undefined ? (typeof width === "number" ? `${width}px` : width) : undefined;
  const mergedStyle: RkStyle | undefined =
    cssWidth || style ? { ...(cssWidth ? { "--rk-prop-width": cssWidth } : undefined), ...style } : undefined;

  const ariaLabel =
    label ??
    (positive.length > 0
      ? positive.map((seg) => `${seg.label ?? seg.id}: ${seg.value}`).join(", ")
      : "Empty bar");

  return (
    <span
      ref={ref}
      role="img"
      aria-label={ariaLabel}
      className={cx("rk-prop-bar", className)}
      data-rk-size={size === "xs" ? undefined : size}
      style={mergedStyle}
      {...rest}
    >
      {total > 0
        ? positive.map((seg) => (
            <span
              key={seg.id}
              className="rk-prop-seg"
              data-rk-tone={seg.tone === "muted" ? undefined : seg.tone}
              style={{ flexGrow: seg.value }}
              title={seg.label ? `${seg.label}: ${seg.value}` : undefined}
            />
          ))
        : null}
    </span>
  );
}
