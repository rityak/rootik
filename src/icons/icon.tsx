import { createContext, type HTMLAttributes, type ReactNode, type Ref, useContext, useMemo } from "react";
import { cx, type RkStyle } from "../lib/cx";

export type IconSize = "xs" | "sm" | "md" | "lg" | number | (string & {});

export type IconTone =
  | "inherit"
  | "primary"
  | "secondary"
  | "muted"
  | "accent"
  | "success"
  | "info"
  | "warning"
  | "danger";

export interface RootikIconConfig {
  readonly size: IconSize;
  readonly strokeWidth: number;
}

export const ROOTIK_ICON_DEFAULTS: RootikIconConfig = {
  size: "md",
  strokeWidth: 1.45,
};

const RootikIconContext = /*#__PURE__*/ createContext<RootikIconConfig>(ROOTIK_ICON_DEFAULTS);

export function useRootikIcons(): RootikIconConfig {
  return useContext(RootikIconContext);
}

export interface IconProviderProps {
  readonly size?: IconSize;
  readonly strokeWidth?: number;
  readonly children: ReactNode;
}

export function IconProvider({ size, strokeWidth, children }: IconProviderProps) {
  const parent = useRootikIcons();
  const value = useMemo<RootikIconConfig>(
    () => ({
      size: size ?? parent.size,
      strokeWidth: strokeWidth ?? parent.strokeWidth,
    }),
    [parent.size, parent.strokeWidth, size, strokeWidth],
  );
  return <RootikIconContext value={value}>{children}</RootikIconContext>;
}

export interface IconProps extends HTMLAttributes<HTMLSpanElement> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly size?: IconSize;
  readonly tone?: IconTone;
  /** Accessible label; when omitted (and no aria-label/aria-labelledby is passed), the icon is decorative */
  readonly label?: string;
}

const NAMED_SIZES = new Set(["xs", "sm", "md", "lg"]);

export function Icon({ ref, size, tone = "inherit", label, className, style, children, ...rest }: IconProps) {
  const ctx = useRootikIcons();
  const resolvedSize = size ?? ctx.size;
  const namedSize =
    typeof resolvedSize === "string" && NAMED_SIZES.has(resolvedSize)
      ? resolvedSize === "md"
        ? undefined
        : resolvedSize
      : undefined;
  const customSize =
    typeof resolvedSize === "string" && NAMED_SIZES.has(resolvedSize)
      ? undefined
      : typeof resolvedSize === "number"
        ? `${resolvedSize}px`
        : resolvedSize;

  const mergedStyle: RkStyle | undefined =
    customSize || style
      ? { ...(customSize ? { "--rk-icon-size": customSize } : undefined), ...style }
      : undefined;

  const ariaLabel = label ?? rest["aria-label"];
  const hasAccessibleName = Boolean(ariaLabel || rest["aria-labelledby"]);

  if (hasAccessibleName) {
    return (
      <span
        ref={ref}
        role="img"
        aria-label={ariaLabel}
        className={cx("rk-icon", className)}
        data-rk-size={namedSize}
        data-rk-tone={tone === "inherit" ? undefined : tone}
        style={mergedStyle}
        {...rest}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cx("rk-icon", className)}
      data-rk-size={namedSize}
      data-rk-tone={tone === "inherit" ? undefined : tone}
      style={mergedStyle}
      {...rest}
    >
      {children}
    </span>
  );
}
