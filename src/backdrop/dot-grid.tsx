import type { HTMLAttributes, Ref } from "react";
import { cx, type RkStyle } from "../lib/cx";

export interface DotGridProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /** Grid step in pixels (default: 16) */
  readonly size?: number;
  readonly tone?: "default" | "subtle";
}

export function DotGrid({ ref, size = 16, tone = "default", className, style, ...rest }: DotGridProps) {
  const mergedStyle: RkStyle | undefined =
    size !== 16 || style
      ? { ...(size !== 16 ? { "--rk-dot-grid-size": `${size}px` } : undefined), ...style }
      : undefined;

  return (
    <div
      ref={ref}
      className={cx("rk-dot-grid", className)}
      data-rk-tone={tone}
      style={mergedStyle}
      {...rest}
    />
  );
}
