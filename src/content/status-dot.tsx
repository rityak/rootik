import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export type StatusDotTone = "success" | "info" | "warning" | "danger" | "accent" | "muted";

export interface StatusDotProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly tone?: StatusDotTone;
  readonly size?: "sm" | "md" | "lg";
  /** Gentle breathing pulse (auto-disabled in minimal clarity & prefers-reduced-motion) */
  readonly pulse?: boolean;
  /** Accessible status text; when omitted (and no aria-label/aria-labelledby is passed), the dot is decorative */
  readonly label?: string;
}

export function StatusDot({
  ref,
  tone = "muted",
  size = "md",
  pulse = false,
  label,
  className,
  ...rest
}: StatusDotProps) {
  const ariaLabel = label ?? rest["aria-label"];
  const hasAccessibleName = Boolean(ariaLabel || rest["aria-labelledby"]);

  if (hasAccessibleName) {
    return (
      <span
        ref={ref}
        role="img"
        aria-label={ariaLabel}
        className={cx("rk-status-dot", className)}
        data-rk-tone={tone === "muted" ? undefined : tone}
        data-rk-size={size === "md" ? undefined : size}
        data-rk-pulse={pulse ? "true" : undefined}
        {...rest}
      />
    );
  }

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cx("rk-status-dot", className)}
      data-rk-tone={tone === "muted" ? undefined : tone}
      data-rk-size={size === "md" ? undefined : size}
      data-rk-pulse={pulse ? "true" : undefined}
      {...rest}
    />
  );
}
