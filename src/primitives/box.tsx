import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";
import type { SurfaceBorder, SurfacePadding, SurfaceRadius } from "./surface";

export type BoxBorder = SurfaceBorder;

export interface BoxProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly padding?: SurfacePadding;
  readonly border?: BoxBorder;
  readonly radius?: SurfaceRadius;
}

export function Box({
  ref,
  padding = "none",
  border = false,
  radius = "none",
  className,
  ...rest
}: BoxProps) {
  const resolvedBorder = border === true ? "all" : border === false ? undefined : border;

  return (
    <div
      ref={ref}
      className={cx("rk-box", className)}
      data-rk-pad={padding === "none" ? undefined : padding}
      data-rk-border={resolvedBorder}
      data-rk-radius={radius === "none" ? undefined : radius}
      {...rest}
    />
  );
}
