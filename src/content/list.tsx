import type { ButtonHTMLAttributes, HTMLAttributes, MouseEventHandler, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface ListProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly bordered?: boolean;
}

export function List({ ref, bordered = false, className, ...rest }: ListProps) {
  return (
    <div
      ref={ref}
      className={cx("rk-list", className)}
      data-rk-bordered={bordered ? "true" : undefined}
      {...rest}
    />
  );
}

export interface ListRowProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "onClick"> {
  readonly ref?: Ref<HTMLButtonElement | HTMLDivElement>;
  readonly variant?: "default" | "subrow";
  readonly active?: boolean;
  /** Allow multi-line wrapping on title/description instead of single-line truncation */
  readonly wrap?: boolean;
  readonly leading?: ReactNode;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly meta?: ReactNode;
  readonly trailing?: ReactNode;
  readonly onClick?: MouseEventHandler<HTMLButtonElement>;
  readonly type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  readonly disabled?: boolean;
}

function renderRowBody(
  leading: ReactNode,
  title: ReactNode,
  description: ReactNode,
  meta: ReactNode,
  trailing: ReactNode,
  children: ReactNode,
  wrap: boolean,
) {
  if (children != null && children !== false) {
    return children;
  }
  const hasLeading = leading != null && leading !== false;
  const hasDesc = description != null && description !== false;
  const hasMeta = meta != null && meta !== false;
  const hasTrailing = trailing != null && trailing !== false;

  return (
    <>
      {hasLeading ? <span className="rk-list-row-leading">{leading}</span> : null}
      <span className="rk-list-row-main">
        {title != null && title !== false ? (
          <span className="rk-list-row-title" title={!wrap && typeof title === "string" ? title : undefined}>
            {title}
          </span>
        ) : null}
        {hasDesc ? (
          <span
            className="rk-list-row-desc"
            title={!wrap && typeof description === "string" ? description : undefined}
          >
            {description}
          </span>
        ) : null}
      </span>
      {hasMeta ? <span className="rk-list-row-meta">{meta}</span> : null}
      {hasTrailing ? <span className="rk-list-row-trailing">{trailing}</span> : null}
    </>
  );
}

export function ListRow({
  ref,
  variant = "default",
  active,
  wrap = false,
  leading,
  title,
  description,
  meta,
  trailing,
  children,
  className,
  onClick,
  type = "button",
  disabled,
  ...rest
}: ListRowProps) {
  if (onClick !== undefined) {
    return (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type={type}
        disabled={disabled}
        aria-pressed={active !== undefined ? active : undefined}
        className={cx("rk-list-row", className)}
        data-rk-variant={variant === "default" ? undefined : variant}
        data-rk-active={active ? "true" : undefined}
        data-rk-wrap={wrap ? "true" : undefined}
        data-rk-interactive="true"
        onClick={onClick}
        {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {renderRowBody(leading, title, description, meta, trailing, children, wrap)}
      </button>
    );
  }

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      className={cx("rk-list-row", className)}
      data-rk-variant={variant === "default" ? undefined : variant}
      data-rk-active={active ? "true" : undefined}
      data-rk-wrap={wrap ? "true" : undefined}
      {...(rest as HTMLAttributes<HTMLDivElement>)}
    >
      {renderRowBody(leading, title, description, meta, trailing, children, wrap)}
    </div>
  );
}
