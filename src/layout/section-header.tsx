import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type SectionHeaderVariant = "bar" | "plain";

export interface SectionHeaderProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly start?: ReactNode;
  readonly end?: ReactNode;
  /** "bar": recessed hairline strip (default); "plain": quiet borderless label row */
  readonly variant?: SectionHeaderVariant;
}

export function SectionHeader({
  ref,
  start,
  end,
  variant = "bar",
  children,
  className,
  ...rest
}: SectionHeaderProps) {
  return (
    <div
      ref={ref}
      className={cx("rk-section-header", className)}
      data-rk-variant={variant === "bar" ? undefined : variant}
      {...rest}
    >
      {children ?? (
        <>
          <div className="rk-section-header-slot">{start}</div>
          <div className="rk-section-header-slot">{end}</div>
        </>
      )}
    </div>
  );
}
