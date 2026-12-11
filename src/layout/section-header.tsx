import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface SectionHeaderProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly start?: ReactNode;
  readonly end?: ReactNode;
}

export function SectionHeader({ ref, start, end, children, className, ...rest }: SectionHeaderProps) {
  return (
    <div ref={ref} className={cx("rk-section-header", className)} {...rest}>
      {children ?? (
        <>
          <div className="rk-section-header-slot">{start}</div>
          <div className="rk-section-header-slot">{end}</div>
        </>
      )}
    </div>
  );
}
