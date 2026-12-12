import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface SettingsGroupProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  readonly ref?: Ref<HTMLElement>;
  /** Quiet section heading above the settings rows */
  readonly title?: ReactNode;
  /** Optional right-side action aligned with the group title */
  readonly action?: ReactNode;
  readonly children: ReactNode;
}

/**
 * Clean, borderless single-column settings group without card-in-card chrome.
 */
export function SettingsGroup({ ref, title, action, children, className, ...rest }: SettingsGroupProps) {
  const hasTitle = title != null && title !== false;
  const hasAction = action != null && action !== false;

  return (
    <section ref={ref} className={cx("rk-settings-group", className)} {...rest}>
      {hasTitle || hasAction ? (
        <div className="rk-settings-group-head">
          {hasTitle ? <h2 className="rk-settings-group-title">{title}</h2> : <span />}
          {hasAction ? <div className="rk-settings-group-action">{action}</div> : null}
        </div>
      ) : null}
      <div className="rk-settings-group-list">{children}</div>
    </section>
  );
}

export interface SettingsRowProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** Right-side control (Switch, soft Select, Button, etc.) */
  readonly control?: ReactNode;
}

/**
 * Single clean setting row: label + short description on the left, control on the right.
 */
export function SettingsRow({
  ref,
  title,
  description,
  control,
  children,
  className,
  ...rest
}: SettingsRowProps) {
  const hasDesc = description != null && description !== false;
  const hasControl = control != null && control !== false;

  return (
    <div ref={ref} className={cx("rk-settings-row", className)} {...rest}>
      <div className="rk-settings-row-copy">
        <span className="rk-settings-row-title">{title}</span>
        {hasDesc ? <span className="rk-settings-row-desc">{description}</span> : null}
      </div>
      {hasControl || children ? <div className="rk-settings-row-control">{control ?? children}</div> : null}
    </div>
  );
}
