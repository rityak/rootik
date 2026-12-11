import { type HTMLAttributes, type Ref, useState } from "react";
import { cx } from "../lib/cx";
export interface MotionLayerProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly visible?: boolean;
  readonly animate?: boolean;
}
export function MotionLayer({
  ref,
  visible = true,
  animate = true,
  hidden,
  inert,
  className,
  ...rest
}: MotionLayerProps) {
  return (
    <div
      {...rest}
      ref={ref}
      hidden={hidden || !visible}
      inert={inert || !visible}
      className={cx("rk-motion-layer", className)}
      data-rk-animate={animate || undefined}
    />
  );
}
export interface RollingNumberProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly value: number | null;
  readonly formatValue?: (value: number) => string;
  readonly missingLabel?: string;
  readonly animate?: boolean;
}
export function RollingNumber({
  ref,
  value,
  formatValue = String,
  missingLabel = "—",
  animate = true,
  className,
  ...rest
}: RollingNumberProps) {
  const text = typeof value === "number" && Number.isFinite(value) ? formatValue(value) : missingLabel;
  const [history, setHistory] = useState({ current: text, previous: text });
  if (history.current !== text) setHistory({ current: text, previous: history.current });
  const previous = Array.from(history.previous);
  const characters = Array.from(text).map((character, position) => ({
    id: `${position}:${character}`,
    character,
    old: previous[position] ?? character,
  }));
  return (
    <span
      {...rest}
      ref={ref}
      className={cx("rk-rolling-number", className)}
      data-rk-animate={animate || undefined}
    >
      <span className="rk-sr-only">{text}</span>
      <span aria-hidden="true">
        {characters.map(({ id, character, old }) =>
          /[0-9]/.test(character) && /[0-9]/.test(old) ? (
            <span key={id} className="rk-number-digit">
              <span className="rk-number-track" data-rk-changing={character !== old || undefined}>
                <span>{old}</span>
                <span>{character}</span>
              </span>
            </span>
          ) : (
            <span key={id}>{character}</span>
          ),
        )}
      </span>
    </span>
  );
}
export interface TextShimmerProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly children: string;
  readonly active?: boolean;
}
export function TextShimmer({ ref, active = true, className, children, ...rest }: TextShimmerProps) {
  return (
    <span
      {...rest}
      ref={ref}
      className={cx("rk-text-shimmer", className)}
      data-rk-active={active || undefined}
    >
      {children}
    </span>
  );
}
