import type { HTMLAttributes, ReactNode, Ref } from "react";
import { EmptyState } from "../content/empty-state";
import { Button } from "../controls/button";
import { cx } from "../lib/cx";
import { Callout } from "../typography/callout";
import { Skeleton } from "./skeleton";

export type DataStatus = "loading" | "error" | "empty" | "ready";
export interface DataStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly status: DataStatus;
  readonly children?: ReactNode | (() => ReactNode);
  readonly loadingContent?: ReactNode;
  readonly loadingLabel?: string;
  readonly error?: ReactNode;
  readonly errorTitle?: ReactNode;
  readonly emptyContent?: ReactNode;
  readonly emptyTitle?: ReactNode;
  readonly onRetry?: () => void;
  readonly retryLabel?: string;
}
export function DataState({
  ref,
  status,
  children,
  loadingContent,
  loadingLabel = "Loading…",
  error,
  errorTitle = "Unable to load data",
  emptyContent,
  emptyTitle = "No results",
  onRetry,
  retryLabel = "Retry",
  className,
  ...rest
}: DataStateProps) {
  return (
    <div
      ref={ref}
      className={cx("rk-data-state", className)}
      aria-busy={status === "loading"}
      data-rk-status={status}
      {...rest}
    >
      {status === "ready" ? (
        typeof children === "function" ? (
          children()
        ) : (
          children
        )
      ) : status === "loading" ? (
        <>
          <span role="status" className="rk-sr-only">
            {loadingLabel}
          </span>
          {loadingContent ?? <Skeleton />}
        </>
      ) : status === "empty" ? (
        (emptyContent ?? <EmptyState title={emptyTitle} />)
      ) : (
        <Callout tone="danger" title={errorTitle} role="alert">
          <div>{error}</div>
          {onRetry ? <Button onClick={onRetry}>{retryLabel}</Button> : null}
        </Callout>
      )}
    </div>
  );
}
