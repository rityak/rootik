import { cx } from "../lib/cx";
import { Button, type ButtonProps } from "./button";

export type PowerState = "off" | "on" | "pending" | "error";

export type PowerButtonVariant = "button" | "tile" | "circle";

export interface PowerButtonProps
  extends Omit<ButtonProps, "active" | "loading" | "leadingIcon" | "variant"> {
  readonly state?: PowerState;
  /** "button": labeled button; "tile": compact 44px rounded squircle icon toggle; "circle": round icon toggle */
  readonly variant?: PowerButtonVariant;
  /** Semantic tone used when `state="on"` (default: "success") */
  readonly onTone?: "success" | "accent";
  readonly labels?: Partial<Readonly<Record<PowerState, string>>>;
}

const DEFAULTS: Readonly<Record<PowerState, string>> = {
  off: "Connect",
  on: "Connected",
  pending: "Connecting",
  error: "Retry connection",
};

export function PowerButton({
  state = "off",
  variant = "button",
  onTone = "success",
  labels,
  className,
  children,
  "aria-label": ariaLabel,
  ...rest
}: PowerButtonProps) {
  const isIconOnly = variant === "tile" || variant === "circle";
  const resolvedLabel = labels?.[state] ?? DEFAULTS[state];
  const resolvedTone =
    state === "error" ? "danger" : state === "pending" ? "warning" : state === "on" ? onTone : "default";

  return (
    <Button
      variant={isIconOnly ? (state === "off" ? "ghost" : "soft") : state === "off" ? "secondary" : "soft"}
      tone={resolvedTone}
      {...rest}
      active={state === "on"}
      loading={state === "pending"}
      aria-label={ariaLabel ?? (isIconOnly ? resolvedLabel : undefined)}
      className={cx("rk-power-button", className)}
      data-rk-state={state}
      data-rk-power-variant={variant === "button" ? undefined : variant}
      leadingIcon={
        isIconOnly && state === "pending" ? undefined : (
          <svg
            className="rk-power-glyph"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2v10M18.4 6.6a9 9 0 1 1-12.77.04" />
          </svg>
        )
      }
    >
      {isIconOnly ? null : (children ?? resolvedLabel)}
    </Button>
  );
}
