import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type ButtonVariant = "secondary" | "primary" | "soft" | "ghost" | "danger" | "bracket";

export type ButtonSize = "xs" | "sm" | "md";

export type ButtonTone = "default" | "accent" | "success" | "info" | "warning" | "danger";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "prefix"> {
  readonly ref?: Ref<HTMLButtonElement>;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  /** Semantic color accent used by soft / ghost / bracket variants */
  readonly tone?: ButtonTone;
  /** Visual & ARIA toggled state (`aria-pressed` when not explicitly passed) */
  readonly active?: boolean;
  /** Disables interaction and shows a compact inline spinner without collapsing button width */
  readonly loading?: boolean;
  readonly leadingIcon?: ReactNode;
  readonly trailingIcon?: ReactNode;
  /** Optional muted key prefix, especially ergonomic with `variant="bracket"` (e.g. `prefix="Route:"` -> `[Route: All]`) */
  readonly prefix?: ReactNode;
  readonly fullWidth?: boolean;
}

export function Button({
  ref,
  type = "button",
  variant = "secondary",
  size = "sm",
  tone = "default",
  active,
  loading = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  prefix,
  fullWidth = false,
  children,
  className,
  "aria-pressed": ariaPressed,
  "aria-busy": ariaBusy,
  ...rest
}: ButtonProps) {
  const hasLeading = leadingIcon != null && leadingIcon !== false;
  const hasTrailing = trailingIcon != null && trailingIcon !== false;
  const hasPrefix = prefix != null && prefix !== false;
  const hasChildren = children != null && children !== false;
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={cx("rk-btn", className)}
      data-rk-variant={variant}
      data-rk-size={size === "sm" ? undefined : size}
      data-rk-tone={tone === "default" ? undefined : tone}
      data-rk-active={active ? "true" : undefined}
      data-rk-loading={loading ? "true" : undefined}
      data-rk-full={fullWidth ? "true" : undefined}
      aria-pressed={ariaPressed ?? active}
      aria-busy={ariaBusy ?? (loading ? true : undefined)}
      {...rest}
    >
      {loading ? <span className="rk-btn-spinner" aria-hidden="true" /> : null}
      {!loading && hasLeading ? leadingIcon : null}
      {hasPrefix ? <span className="rk-btn-prefix">{prefix}</span> : null}
      {hasChildren ? <span className="rk-btn-label">{children}</span> : null}
      {hasTrailing ? trailingIcon : null}
    </button>
  );
}

export type IconButtonVariant = "ghost" | "secondary" | "soft" | "primary" | "danger";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly ref?: Ref<HTMLButtonElement>;
  /** Required accessible name for icon-only buttons */
  readonly "aria-label": string;
  readonly variant?: IconButtonVariant;
  readonly size?: ButtonSize;
  readonly tone?: ButtonTone;
  readonly active?: boolean;
  readonly loading?: boolean;
}

export function IconButton({
  ref,
  type = "button",
  variant = "ghost",
  size = "sm",
  tone = "default",
  active,
  loading = false,
  disabled = false,
  children,
  className,
  "aria-pressed": ariaPressed,
  "aria-busy": ariaBusy,
  ...rest
}: IconButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={cx("rk-btn", "rk-icon-btn", className)}
      data-rk-variant={variant}
      data-rk-size={size === "sm" ? undefined : size}
      data-rk-tone={tone === "default" ? undefined : tone}
      data-rk-active={active ? "true" : undefined}
      data-rk-loading={loading ? "true" : undefined}
      aria-pressed={ariaPressed ?? active}
      aria-busy={ariaBusy ?? (loading ? true : undefined)}
      {...rest}
    >
      {loading ? <span className="rk-btn-spinner" aria-hidden="true" /> : children}
    </button>
  );
}
