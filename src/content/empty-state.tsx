import type { HTMLAttributes, ReactNode, Ref } from "react";
import { DotGrid } from "../backdrop/dot-grid";
import { cx } from "../lib/cx";

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly icon?: ReactNode;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly action?: ReactNode;
  readonly dotGrid?: boolean;
}

export function EmptyState({
  ref,
  icon,
  title,
  description,
  action,
  dotGrid = false,
  className,
  ...rest
}: EmptyStateProps) {
  const hasIcon = icon != null && icon !== false;
  const hasDesc = description != null && description !== false;
  const hasAction = action != null && action !== false;

  const content = (
    <>
      {hasIcon ? <div className="rk-empty-state-icon">{icon}</div> : null}
      <div className="rk-empty-state-title">{title}</div>
      {hasDesc ? <div className="rk-empty-state-desc">{description}</div> : null}
      {hasAction ? <div className="rk-empty-state-action">{action}</div> : null}
    </>
  );

  if (dotGrid) {
    return (
      <DotGrid ref={ref} tone="subtle" className={cx("rk-empty-state", className)} {...rest}>
        {content}
      </DotGrid>
    );
  }

  return (
    <div ref={ref} className={cx("rk-empty-state", className)} {...rest}>
      {content}
    </div>
  );
}
