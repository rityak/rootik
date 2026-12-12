import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  readonly ref?: Ref<HTMLElement>;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** Optional inline control beside the title (e.g. section enable Switch or status dot) */
  readonly badge?: ReactNode;
  /** Right-side actions or view switchers */
  readonly actions?: ReactNode;
  readonly bordered?: boolean;
}

/**
 * Clean full-width page header for single-window views and modern web panels.
 */
export function PageHeader({
  ref,
  title,
  description,
  badge,
  actions,
  bordered = false,
  className,
  ...rest
}: PageHeaderProps) {
  const hasBadge = badge != null && badge !== false;
  const hasDesc = description != null && description !== false;
  const hasActions = actions != null && actions !== false;

  return (
    <header
      ref={ref}
      className={cx("rk-page-header", className)}
      data-rk-bordered={bordered ? "true" : undefined}
      {...rest}
    >
      <div className="rk-page-header-main">
        <div className="rk-page-header-row">
          <h1 className="rk-page-header-title">{title}</h1>
          {hasBadge ? <div className="rk-page-header-badge">{badge}</div> : null}
        </div>
        {hasDesc ? <p className="rk-page-header-desc">{description}</p> : null}
      </div>
      {hasActions ? <div className="rk-page-header-actions">{actions}</div> : null}
    </header>
  );
}
