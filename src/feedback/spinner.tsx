import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export interface SpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly label?: string;
  readonly size?: "sm" | "md" | "lg";
}

export function Spinner({ ref, label, size = "md", className, ...rest }: SpinnerProps) {
  const named = Boolean(label || rest["aria-label"] || rest["aria-labelledby"]);
  return (
    <span
      ref={ref}
      className={cx("rk-spinner", className)}
      data-rk-size={size}
      role="status"
      aria-label={label}
      aria-hidden={named ? undefined : true}
      {...rest}
    >
      <span className="rk-spinner-mark rk-feedback-animated" aria-hidden="true" />
      {label ? <span className="rk-sr-only">{label}</span> : null}
    </span>
  );
}
