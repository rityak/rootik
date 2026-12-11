import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  readonly ref?: Ref<HTMLHRElement>;
  readonly orientation?: "horizontal" | "vertical";
  readonly tone?: "default" | "subtle" | "strong";
}

export function Divider({
  ref,
  orientation = "horizontal",
  tone = "default",
  className,
  ...rest
}: DividerProps) {
  return (
    <hr
      ref={ref}
      aria-orientation={orientation}
      className={cx("rk-divider", className)}
      data-rk-orientation={orientation}
      data-rk-tone={tone}
      {...rest}
    />
  );
}
