import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export type SurfaceMaterial =
  | "void"
  | "shell"
  | "workspace"
  | "surface"
  | "raised"
  | "recessed"
  | "statusbar"
  | "elevated";

export type SurfaceBorder = boolean | "top" | "bottom" | "left" | "right" | "x" | "y";

export type SurfaceRadius = "none" | "xs" | "sm" | "md" | "lg" | "full";

export type SurfacePadding = "none" | "xs" | "sm" | "md" | "lg";

export type SurfaceTint = "none" | "accent" | "success" | "warning" | "danger";

export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly material?: SurfaceMaterial;
  readonly border?: SurfaceBorder;
  readonly radius?: SurfaceRadius;
  readonly padding?: SurfacePadding;
  /** Optional subtle semantic ambient tint across the surface */
  readonly tint?: SurfaceTint;
}

export function Surface({
  ref,
  material = "surface",
  border = false,
  radius = "none",
  padding = "none",
  tint = "none",
  className,
  ...rest
}: SurfaceProps) {
  const resolvedBorder = border === true ? "all" : border === false ? undefined : border;

  return (
    <div
      ref={ref}
      className={cx("rk-surface", className)}
      data-rk-surface={material}
      data-rk-border={resolvedBorder}
      data-rk-radius={radius}
      data-rk-pad={padding === "none" ? undefined : padding}
      data-rk-tint={tint === "none" ? undefined : tint}
      {...rest}
    />
  );
}
