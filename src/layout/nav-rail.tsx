import { createContext, type HTMLAttributes, type ReactNode, type Ref, useContext, useMemo } from "react";
import { cx, type RkStyle } from "../lib/cx";

export interface NavRailContextValue {
  readonly collapsed: boolean;
}

const NavRailContext = /*#__PURE__*/ createContext<NavRailContextValue>({ collapsed: false });

export function useNavRail(): NavRailContextValue {
  return useContext(NavRailContext);
}

export interface NavRailProps extends HTMLAttributes<HTMLElement> {
  readonly ref?: Ref<HTMLElement>;
  readonly collapsed?: boolean;
  /** Expanded rail width (CSS length or number in px; defaults to scaled ~176px at 13px font) */
  readonly expandedWidth?: number | string;
  /** Collapsed icon-only rail width (CSS length or number in px; defaults to scaled ~50px at 13px font) */
  readonly collapsedWidth?: number | string;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
}

function toCssLength(value: number | string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  return typeof value === "number" ? `${value}px` : value;
}

export function NavRail({
  ref,
  collapsed = false,
  expandedWidth,
  collapsedWidth,
  header,
  footer,
  children,
  className,
  style,
  ...rest
}: NavRailProps) {
  const expanded = toCssLength(expandedWidth);
  const compact = toCssLength(collapsedWidth);

  const mergedStyle: RkStyle | undefined =
    expanded || compact || style
      ? {
          ...(expanded ? { "--rk-nav-width": expanded } : undefined),
          ...(compact ? { "--rk-nav-collapsed-width": compact } : undefined),
          ...style,
        }
      : undefined;

  const hasHeader = header != null && header !== false;
  const hasFooter = footer != null && footer !== false;
  const contextValue = useMemo<NavRailContextValue>(() => ({ collapsed }), [collapsed]);

  return (
    <NavRailContext value={contextValue}>
      <nav
        ref={ref}
        className={cx("rk-nav-rail", className)}
        data-rk-collapsed={collapsed ? "true" : undefined}
        style={mergedStyle}
        {...rest}
      >
        {hasHeader ? <div className="rk-nav-rail-header">{header}</div> : null}
        <div className="rk-nav-rail-content">{children}</div>
        {hasFooter ? <div className="rk-nav-rail-footer">{footer}</div> : null}
      </nav>
    </NavRailContext>
  );
}
