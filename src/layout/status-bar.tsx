import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface StatusBarProps extends HTMLAttributes<HTMLElement> {
  readonly ref?: Ref<HTMLElement>;
  readonly start?: ReactNode;
  readonly end?: ReactNode;
}

export function StatusBar({ ref, start, end, children, className, ...rest }: StatusBarProps) {
  return (
    <footer ref={ref} className={cx("rk-status-bar", className)} {...rest}>
      {children ?? (
        <>
          <div className="rk-status-bar-slot">{start}</div>
          <div className="rk-status-bar-slot">{end}</div>
        </>
      )}
    </footer>
  );
}
