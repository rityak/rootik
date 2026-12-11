import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";
import { Toolbar, type ToolbarProps } from "./toolbar";
export interface DockProps extends ToolbarProps {}
export function Dock({ className, ...rest }: DockProps) {
  return <Toolbar {...rest} className={cx("rk-dock", className)} />;
}
export interface DockSeparatorProps extends HTMLAttributes<HTMLHRElement> {
  readonly ref?: Ref<HTMLHRElement>;
  readonly orientation?: "horizontal" | "vertical";
}
export function DockSeparator({ ref, orientation = "vertical", className, ...rest }: DockSeparatorProps) {
  return (
    <hr {...rest} ref={ref} aria-orientation={orientation} className={cx("rk-dock-separator", className)} />
  );
}
