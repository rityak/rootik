import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface TopBarProps extends HTMLAttributes<HTMLElement> {
  readonly ref?: Ref<HTMLElement>;
  readonly start?: ReactNode;
  readonly center?: ReactNode;
  readonly end?: ReactNode;
  /** Marks the header as a draggable window region for Electron / Tauri WebViews */
  readonly dragRegion?: boolean;
  /** Explicitly show or hide the bottom hairline divider (defaults to chrome behavior) */
  readonly bordered?: boolean;
}

export function TopBar({
  ref,
  start,
  center,
  end,
  children,
  dragRegion = false,
  bordered,
  className,
  ...rest
}: TopBarProps) {
  const hasCenter = center != null && center !== false;

  return (
    <header
      ref={ref}
      className={cx("rk-top-bar", className)}
      data-rk-drag={dragRegion ? "true" : undefined}
      data-rk-bordered={bordered === undefined ? undefined : bordered ? "true" : "false"}
      {...rest}
    >
      {children ?? (
        <>
          <div className="rk-top-bar-slot" data-rk-slot="start">
            {start}
          </div>
          {hasCenter ? (
            <div className="rk-top-bar-slot" data-rk-slot="center">
              {center}
            </div>
          ) : null}
          <div className="rk-top-bar-slot" data-rk-slot="end">
            {end}
          </div>
        </>
      )}
    </header>
  );
}
