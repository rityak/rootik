import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export interface InputGroupProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
}
export interface InputAddonProps extends HTMLAttributes<HTMLSpanElement> {
  readonly ref?: Ref<HTMLSpanElement>;
}
export function InputGroup({ ref, children, className, ...rest }: InputGroupProps) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: Visual input composition; Fieldset is a separate form primitive.
    <div ref={ref} role="group" className={cx("rk-input-group", className)} {...rest}>
      {children}
    </div>
  );
}
export function InputAddon({ ref, children, className, ...rest }: InputAddonProps) {
  return (
    <span ref={ref} className={cx("rk-input-addon", className)} {...rest}>
      {children}
    </span>
  );
}
