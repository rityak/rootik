import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type KeyValueTone = "primary" | "secondary" | "accent" | "success" | "info" | "warning" | "danger";

export interface KeyValueProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly label: ReactNode;
  readonly value: ReactNode;
  readonly orientation?: "horizontal" | "vertical";
  readonly monoValue?: boolean;
  readonly tabular?: boolean;
  readonly tone?: KeyValueTone;
}

export function KeyValue({
  ref,
  label,
  value,
  orientation = "horizontal",
  monoValue = true,
  tabular = true,
  tone = "primary",
  className,
  ...rest
}: KeyValueProps) {
  return (
    <div
      ref={ref}
      className={cx("rk-kv", className)}
      data-rk-orientation={orientation === "horizontal" ? undefined : orientation}
      {...rest}
    >
      <span className="rk-kv-label">{label}</span>
      <span
        className="rk-kv-value"
        data-rk-tone={tone === "primary" ? undefined : tone}
        data-rk-mono={monoValue ? "true" : undefined}
        data-rk-tabular={tabular ? "true" : undefined}
      >
        {value}
      </span>
    </div>
  );
}
