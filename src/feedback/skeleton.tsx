import type { CSSProperties, HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly lines?: number;
  readonly width?: CSSProperties["width"];
  readonly height?: CSSProperties["height"];
}
export function Skeleton({ ref, lines = 3, width, height, className, style, ...rest }: SkeletonProps) {
  const count = Number.isFinite(lines) ? Math.max(0, Math.floor(lines)) : 3;
  const slots = Array.from({ length: count }, (_, position) => ({
    id: `line-${position}`,
    short: count > 1 && position === count - 1,
  }));
  return (
    <div
      ref={ref}
      className={cx("rk-skeleton", className)}
      style={{ width, ...style }}
      {...rest}
      aria-hidden="true"
    >
      {slots.map((slot) => (
        <span
          key={slot.id}
          className="rk-skeleton-line rk-feedback-animated"
          style={{ height, width: slot.short ? "80%" : undefined }}
        />
      ))}
    </div>
  );
}
