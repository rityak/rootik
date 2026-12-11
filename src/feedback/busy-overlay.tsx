import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";
import { PortalScope } from "../overlays/portal";
import { Spinner } from "./spinner";

export interface BusyOverlayProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly busy: boolean;
  readonly label?: string;
  readonly indicator?: ReactNode;
}
export function BusyOverlay({
  ref,
  busy,
  label = "Updating…",
  indicator,
  children,
  className,
  ...rest
}: BusyOverlayProps) {
  return (
    <div ref={ref} className={cx("rk-busy", className)} aria-busy={busy} {...rest}>
      <div className="rk-busy-content" inert={busy || undefined}>
        <PortalScope>{children}</PortalScope>
      </div>
      {busy ? (
        <div className="rk-busy-indicator" role="status">
          {indicator ?? <Spinner />}
          <span>{label}</span>
        </div>
      ) : null}
    </div>
  );
}
