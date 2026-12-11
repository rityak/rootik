import type { ButtonHTMLAttributes, HTMLAttributes, Ref } from "react";
import { cx, type RkStyle } from "../lib/cx";

export interface HairlineGridProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /** Fixed column count or explicit CSS template */
  readonly columns?: number | string;
  /** Responsive minimum tile width (e.g. "210px" or "16em") */
  readonly minColWidth?: string;
  /** Draw a 1px outer perimeter border around the grid */
  readonly outerBorder?: boolean;
  /** Draw a trailing 1px bottom border (useful for full-bleed rows inside a workspace) */
  readonly borderBottom?: boolean;
}

export function HairlineGrid({
  ref,
  columns,
  minColWidth,
  outerBorder = false,
  borderBottom = true,
  className,
  style,
  ...rest
}: HairlineGridProps) {
  let templateColumns: string | undefined;
  if (minColWidth) {
    templateColumns = `repeat(auto-fit, minmax(min(${minColWidth}, 100%), 1fr))`;
  } else if (typeof columns === "number") {
    templateColumns = `repeat(${columns}, minmax(0, 1fr))`;
  } else if (typeof columns === "string") {
    templateColumns = columns;
  }

  const mergedStyle: RkStyle | undefined =
    templateColumns || style
      ? { ...(templateColumns ? { "--rk-hgrid-cols": templateColumns } : undefined), ...style }
      : undefined;

  return (
    <div
      ref={ref}
      className={cx("rk-hairline-grid", className)}
      data-rk-outer-border={outerBorder ? "true" : undefined}
      data-rk-border-bottom={borderBottom && !outerBorder ? "true" : undefined}
      style={mergedStyle}
      {...rest}
    />
  );
}

export type HairlineGridItemProps =
  | (HTMLAttributes<HTMLDivElement> & {
      readonly ref?: Ref<HTMLDivElement>;
      readonly active?: boolean;
      readonly interactive?: false;
      readonly onClick?: undefined;
    })
  | (ButtonHTMLAttributes<HTMLButtonElement> & {
      readonly ref?: Ref<HTMLButtonElement>;
      readonly active?: boolean;
      readonly interactive?: boolean;
      readonly onClick: NonNullable<ButtonHTMLAttributes<HTMLButtonElement>["onClick"]>;
    });

export function HairlineGridItem(props: HairlineGridItemProps) {
  if (props.onClick !== undefined) {
    const { ref, active = false, interactive: _interactive, className, type = "button", ...rest } = props;
    return (
      <button
        ref={ref}
        type={type}
        aria-pressed={active}
        className={cx("rk-hairline-tile", className)}
        data-rk-active={active ? "true" : undefined}
        data-rk-interactive="true"
        {...rest}
      />
    );
  }

  const { ref, active = false, interactive: _interactive, className, ...rest } = props;
  return (
    <div
      ref={ref}
      className={cx("rk-hairline-tile", className)}
      data-rk-active={active ? "true" : undefined}
      {...rest}
    />
  );
}
