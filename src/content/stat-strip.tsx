import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type StatTone = "primary" | "secondary" | "accent" | "success" | "info" | "warning" | "danger";

export interface StatStripItem {
  readonly id?: string;
  readonly label: ReactNode;
  readonly value: ReactNode;
  readonly tone?: StatTone;
  readonly icon?: ReactNode;
}

export interface StatStripProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly items?: readonly StatStripItem[];
  /** "stacked": label above prominent value; "inline": single-line compact telemetry strip */
  readonly layout?: "stacked" | "inline";
}

/**
 * Lightweight horizontal metric strip for monitor views, headers, and calm web panels
 * without heavy card grids.
 */
export function StatStrip({ ref, items, layout = "stacked", children, className, ...rest }: StatStripProps) {
  return (
    <div
      ref={ref}
      className={cx("rk-stat-strip", className)}
      data-rk-layout={layout === "stacked" ? undefined : layout}
      {...rest}
    >
      {children ??
        items?.map((item, idx) => (
          <div key={item.id ?? String(idx)} className="rk-stat-item">
            <span className="rk-stat-label">
              {item.icon ? <span className="rk-stat-icon">{item.icon}</span> : null}
              {item.label}
            </span>
            <strong className="rk-stat-value" data-rk-tone={item.tone === "primary" ? undefined : item.tone}>
              {item.value}
            </strong>
          </div>
        ))}
    </div>
  );
}
