import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export interface BottomBarProps extends HTMLAttributes<HTMLElement> {
  readonly ref?: Ref<HTMLElement>;
  /** When true, automatically appears only on compact/mobile AppShell widths (<= 680px) */
  readonly mobileOnly?: boolean;
}

export function BottomBar({ ref, mobileOnly = true, className, ...rest }: BottomBarProps) {
  return (
    <nav
      ref={ref}
      className={cx("rk-bottom-bar", className)}
      data-rk-mobile-only={mobileOnly ? "true" : undefined}
      {...rest}
    />
  );
}
