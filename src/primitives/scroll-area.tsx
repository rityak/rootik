import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly axis?: "both" | "y" | "x";
}

export function ScrollArea({ ref, axis = "y", className, ...rest }: ScrollAreaProps) {
  return <div ref={ref} className={cx("rk-scroll", className)} data-rk-axis={axis} {...rest} />;
}
