import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly orientation?: "horizontal" | "vertical";
}
export function ButtonGroup({
  ref,
  orientation = "horizontal",
  children,
  className,
  ...rest
}: ButtonGroupProps) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: Visual action group, without fieldset form semantics.
    <div
      ref={ref}
      role="group"
      className={cx("rk-button-group", className)}
      data-rk-orientation={orientation}
      {...rest}
    >
      {children}
    </div>
  );
}
