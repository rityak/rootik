import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type BadgeVariant = "soft" | "plain" | "bracket" | "outline" | "solid";

export type BadgeTone =
  | "neutral"
  | "accent"
  | "secondary"
  | "tertiary"
  | "success"
  | "info"
  | "warning"
  | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly variant?: BadgeVariant;
  readonly tone?: BadgeTone;
  readonly size?: "xs" | "sm" | "md";
  readonly icon?: ReactNode;
}

export function Badge({
  ref,
  variant = "soft",
  tone = "neutral",
  size = "sm",
  icon,
  children,
  className,
  ...rest
}: BadgeProps) {
  const hasIcon = icon != null && icon !== false;
  const hasChildren = children != null && children !== false;
  return (
    <span
      ref={ref}
      className={cx("rk-badge", className)}
      data-rk-variant={variant}
      data-rk-tone={tone === "neutral" ? undefined : tone}
      data-rk-size={size === "sm" ? undefined : size}
      {...rest}
    >
      {hasIcon ? icon : null}
      {hasChildren ? <span className="rk-badge-label">{children}</span> : null}
    </span>
  );
}
