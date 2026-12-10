import type { HTMLAttributes, Ref } from "react";
import { Badge, type BadgeTone } from "../content/badge";
import { StatusDot, type StatusDotTone } from "../content/status-dot";
import { cx } from "../lib/cx";
export type IndicatorPlacement = "top-start" | "top-end" | "bottom-start" | "bottom-end";
export interface IndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly label: string;
  readonly count?: number;
  readonly max?: number;
  readonly showZero?: boolean;
  readonly dot?: boolean;
  readonly visible?: boolean;
  readonly tone?: BadgeTone;
  readonly placement?: IndicatorPlacement;
  readonly overlap?: "rectangle" | "circle";
}
export function Indicator({
  ref,
  label,
  count,
  max = 99,
  showZero = false,
  dot = false,
  visible = true,
  tone = "danger",
  placement = "top-end",
  overlap = "rectangle",
  children,
  className,
  ...rest
}: IndicatorProps) {
  const number = count !== undefined && Number.isFinite(count) && count >= 0 ? Math.floor(count) : null;
  const cap = Number.isFinite(max) && max >= 0 ? Math.floor(max) : 99;
  const show = visible && (dot || (number !== null && (number > 0 || showZero)));
  const dotTone: StatusDotTone =
    tone === "neutral" ? "muted" : tone === "secondary" || tone === "tertiary" ? "accent" : tone;
  return (
    <span
      {...rest}
      ref={ref}
      className={cx("rk-indicator", className)}
      data-rk-placement={placement}
      data-rk-overlap={overlap}
    >
      {children}
      {show && (
        <span className="rk-indicator-marker" role="img" aria-label={label}>
          {dot ? (
            <StatusDot aria-hidden="true" tone={dotTone} />
          ) : (
            <Badge aria-hidden="true" tone={tone} variant="solid" size="xs">
              {number !== null && number > cap ? `${cap}+` : number}
            </Badge>
          )}
        </span>
      )}
    </span>
  );
}
