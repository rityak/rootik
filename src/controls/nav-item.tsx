import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useId,
} from "react";
import { useNavRail } from "../layout/nav-rail";
import { cx } from "../lib/cx";

interface NavItemBaseProps {
  readonly icon?: ReactNode;
  readonly label: ReactNode;
  readonly badge?: ReactNode;
  readonly active?: boolean;
  /** Overrides `NavRail` collapsed context when explicitly provided */
  readonly collapsed?: boolean;
  readonly disabled?: boolean;
}

export type NavItemProps =
  | (Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> &
      NavItemBaseProps & {
        readonly ref?: Ref<HTMLButtonElement>;
        readonly href?: undefined;
      })
  | (Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> &
      NavItemBaseProps & {
        readonly ref?: Ref<HTMLAnchorElement>;
        readonly href: string;
      });

export function NavItem(props: NavItemProps) {
  const rail = useNavRail();
  const isCollapsed = props.collapsed ?? rail.collapsed;
  const hasIcon = props.icon != null && props.icon !== false;
  const hasBadge = props.badge != null && props.badge !== false;
  const resolvedTitle =
    props.title ?? (isCollapsed && typeof props.label === "string" ? props.label : undefined);

  if (props.href !== undefined) {
    const {
      ref,
      href,
      icon,
      label,
      badge: _badge,
      active = false,
      collapsed: _collapsed,
      disabled = false,
      className,
      title: _title,
      onClick,
      tabIndex,
      role,
      "aria-current": ariaCurrent,
      "aria-disabled": ariaDisabled,
      ...rest
    } = props;

    return (
      <a
        ref={ref}
        href={disabled ? undefined : href}
        role={disabled ? "link" : role}
        title={resolvedTitle}
        className={cx("rk-nav-item", className)}
        data-rk-active={active ? "true" : undefined}
        data-rk-collapsed={isCollapsed ? "true" : undefined}
        data-rk-disabled={disabled ? "true" : undefined}
        aria-current={ariaCurrent ?? (active ? "page" : undefined)}
        aria-disabled={ariaDisabled ?? (disabled ? "true" : undefined)}
        tabIndex={disabled ? -1 : tabIndex}
        onClick={
          disabled
            ? (e) => {
                e.preventDefault();
              }
            : onClick
        }
        {...rest}
      >
        {hasIcon ? <span className="rk-nav-item-icon">{icon}</span> : null}
        {isCollapsed ? (
          <span className="rk-sr-only">{label}</span>
        ) : (
          <span className="rk-nav-item-label">{label}</span>
        )}
        {!isCollapsed && hasBadge ? <span className="rk-nav-item-badge">{props.badge}</span> : null}
      </a>
    );
  }

  const {
    ref,
    href: _href,
    type = "button",
    icon,
    label,
    badge,
    active = false,
    collapsed: _collapsed,
    disabled = false,
    className,
    title: _title,
    "aria-current": ariaCurrent,
    ...rest
  } = props;

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      title={resolvedTitle}
      className={cx("rk-nav-item", className)}
      data-rk-active={active ? "true" : undefined}
      data-rk-collapsed={isCollapsed ? "true" : undefined}
      aria-current={ariaCurrent ?? (active ? "page" : undefined)}
      {...rest}
    >
      {hasIcon ? <span className="rk-nav-item-icon">{icon}</span> : null}
      {isCollapsed ? (
        <span className="rk-sr-only">{label}</span>
      ) : (
        <span className="rk-nav-item-label">{label}</span>
      )}
      {!isCollapsed && hasBadge ? <span className="rk-nav-item-badge">{badge}</span> : null}
    </button>
  );
}

export interface NavGroupProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  readonly ref?: Ref<HTMLElement>;
  readonly title?: ReactNode;
  readonly collapsed?: boolean;
}

export function NavGroup({
  ref,
  title,
  collapsed,
  children,
  className,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: NavGroupProps) {
  const rail = useNavRail();
  const titleId = useId();
  const isCollapsed = collapsed ?? rail.collapsed;
  const hasTitle = title != null && title !== false;
  const showTitle = hasTitle && !isCollapsed;

  return (
    <section
      ref={ref}
      aria-labelledby={ariaLabelledBy ?? (showTitle ? titleId : undefined)}
      className={cx("rk-nav-group", className)}
      data-rk-collapsed={isCollapsed ? "true" : undefined}
      {...rest}
    >
      {showTitle ? (
        <div id={titleId} className="rk-nav-group-title">
          {title}
        </div>
      ) : null}
      <div className="rk-nav-group-list">{children}</div>
    </section>
  );
}
