import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export type SpaceToken = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly direction?: "column" | "row";
  readonly gap?: SpaceToken;
  readonly align?: "start" | "center" | "end" | "stretch" | "baseline";
  readonly justify?: "start" | "center" | "end" | "between";
  readonly wrap?: boolean;
  readonly inline?: boolean;
}

export function Stack({
  ref,
  direction = "column",
  gap = 0,
  align,
  justify,
  wrap = false,
  inline = false,
  className,
  ...rest
}: StackProps) {
  return (
    <div
      ref={ref}
      className={cx("rk-stack", className)}
      data-rk-dir={direction}
      data-rk-gap={gap === 0 ? undefined : String(gap)}
      data-rk-align={align}
      data-rk-justify={justify}
      data-rk-wrap={wrap ? "true" : undefined}
      data-rk-inline={inline ? "true" : undefined}
      {...rest}
    />
  );
}
