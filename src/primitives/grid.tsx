import type { HTMLAttributes, Ref } from "react";
import { cx, type RkStyle } from "../lib/cx";
import type { SpaceToken } from "./stack";

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /** Fixed column count (e.g. 2, 3) or explicit CSS grid-template-columns string */
  readonly columns?: number | string;
  /** Auto-fit responsive minimum column width (e.g. "220px" or "16em") */
  readonly minColWidth?: string;
  readonly gap?: SpaceToken;
}

export function Grid({ ref, columns, minColWidth, gap = 0, className, style, ...rest }: GridProps) {
  let templateColumns: string | undefined;
  if (minColWidth) {
    templateColumns = `repeat(auto-fit, minmax(min(${minColWidth}, 100%), 1fr))`;
  } else if (typeof columns === "number") {
    templateColumns = `repeat(${columns}, minmax(0, 1fr))`;
  } else if (typeof columns === "string") {
    templateColumns = columns;
  }

  const mergedStyle: RkStyle | undefined =
    templateColumns || style
      ? { ...(templateColumns ? { "--rk-grid-cols": templateColumns } : undefined), ...style }
      : undefined;

  return (
    <div
      ref={ref}
      className={cx("rk-grid", className)}
      data-rk-gap={gap === 0 ? undefined : String(gap)}
      style={mergedStyle}
      {...rest}
    />
  );
}
