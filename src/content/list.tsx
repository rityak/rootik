import type { ButtonHTMLAttributes, HTMLAttributes, MouseEventHandler, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export type ListVariant = "divided" | "inset" | "plain";

export interface ListProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /** "divided": hairline-separated edge-to-edge rows; "inset": rounded borderless rows with breathing room; "plain": flat borderless rows */
  readonly variant?: ListVariant;
  readonly bordered?: boolean;
}

export function List({ ref, variant = "divided", bordered = false, className, ...rest }: ListProps) {
  return (
    <div
      ref={ref}
      className={cx("rk-list", className)}
      data-rk-variant={variant === "divided" ? undefined : variant}
      data-rk-bordered={bordered ? "true" : undefined}
      {...rest}
    />
  );
}

export interface ListRowProps extends Omit<HTMLAttributes<HTMLElement>, "title" | "onClick" | "onSelect"> {
  readonly ref?: Ref<HTMLButtonElement | HTMLDivElement>;
  readonly variant?: "default" | "subrow";
  readonly active?: boolean;
  /** Allow multi-line wrapping on title/description instead of single-line truncation */
  readonly wrap?: boolean;
  readonly leading?: ReactNode;
  readonly title?: ReactNode;
  /** Quiet inline metadata rendered beside the title on the same line (e.g. protocol or count) */
  readonly subtitle?: ReactNode;
  readonly description?: ReactNode;
  /** Render description in monospace tabular font (default: false — UI sans font) */
  readonly descriptionMono?: boolean;
  readonly meta?: ReactNode;
  readonly trailing?: ReactNode;
  /** Reveal trailing controls only on row hover/focus-within (always visible on touch devices) */
  readonly trailingReveal?: "always" | "hover";
  /**
   * Renders the entire row as a native `<button>`. Only use when `leading`/`trailing` contain
   * non-interactive content; use `onSelect` when the row also hosts interactive buttons/controls.
   */
  readonly onClick?: MouseEventHandler<HTMLButtonElement>;
  /**
   * Stretched primary row selection action that keeps the row container a `<div>`, so interactive
   * controls in `leading`/`trailing` (IconButton, Switch, Checkbox) stay valid HTML with zero nesting hacks.
   */
  readonly onSelect?: MouseEventHandler<HTMLButtonElement>;
  /** Accessible label for the stretched `onSelect` trigger when `title` is not plain text */
  readonly selectLabel?: string;
  readonly type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  readonly disabled?: boolean;
}

interface RowBodyOptions {
  readonly leading: ReactNode;
  readonly title: ReactNode;
  readonly subtitle: ReactNode;
  readonly description: ReactNode;
  readonly descriptionMono: boolean;
  readonly meta: ReactNode;
  readonly trailing: ReactNode;
  readonly children: ReactNode;
  readonly wrap: boolean;
  readonly interactiveButton: boolean;
  readonly onSelect?: MouseEventHandler<HTMLButtonElement>;
  readonly selectLabel?: string;
  readonly active?: boolean;
  readonly disabled?: boolean;
}

function renderRowBody({
  leading,
  title,
  subtitle,
  description,
  descriptionMono,
  meta,
  trailing,
  children,
  wrap,
  interactiveButton,
  onSelect,
  selectLabel,
  active,
  disabled,
}: RowBodyOptions) {
  if (children != null && children !== false) {
    return children;
  }
  const hasLeading = leading != null && leading !== false;
  const hasTitle = title != null && title !== false;
  const hasSubtitle = subtitle != null && subtitle !== false;
  const hasDesc = description != null && description !== false;
  const hasMeta = meta != null && meta !== false;
  const hasTrailing = trailing != null && trailing !== false;
  const Tag = interactiveButton ? "span" : "div";

  const titleNode = hasTitle ? (
    onSelect !== undefined ? (
      <button
        type="button"
        disabled={disabled}
        aria-pressed={active !== undefined ? active : undefined}
        aria-label={selectLabel}
        className="rk-list-row-trigger"
        onClick={onSelect}
      >
        <span className="rk-list-row-title" title={!wrap && typeof title === "string" ? title : undefined}>
          {title}
        </span>
      </button>
    ) : (
      <Tag className="rk-list-row-title" title={!wrap && typeof title === "string" ? title : undefined}>
        {title}
      </Tag>
    )
  ) : onSelect !== undefined ? (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active !== undefined ? active : undefined}
      aria-label={selectLabel ?? "Select row"}
      className="rk-list-row-trigger rk-list-row-trigger-empty"
      onClick={onSelect}
    />
  ) : null;

  return (
    <>
      {hasLeading ? <Tag className="rk-list-row-leading">{leading}</Tag> : null}
      <Tag className="rk-list-row-main">
        {hasTitle || hasSubtitle || onSelect !== undefined ? (
          <Tag className="rk-list-row-heading">
            {titleNode}
            {hasSubtitle ? <span className="rk-list-row-subtitle">{subtitle}</span> : null}
          </Tag>
        ) : null}
        {hasDesc ? (
          <Tag
            className="rk-list-row-desc"
            data-rk-mono={descriptionMono ? "true" : undefined}
            title={!wrap && typeof description === "string" ? description : undefined}
          >
            {description}
          </Tag>
        ) : null}
      </Tag>
      {hasMeta ? <Tag className="rk-list-row-meta">{meta}</Tag> : null}
      {hasTrailing ? <Tag className="rk-list-row-trailing">{trailing}</Tag> : null}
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
  subtitle,
  description,
  descriptionMono = false,
  meta,
  trailing,
  trailingReveal = "always",
  children,
  className,
  onClick,
  onSelect,
  selectLabel,
  type = "button",
  disabled,
  ...rest
}: ListRowProps) {
  if (onClick !== undefined && onSelect === undefined) {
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
        data-rk-trailing-reveal={trailingReveal === "hover" ? "hover" : undefined}
        onClick={onClick}
        {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {renderRowBody({
          leading,
          title,
          subtitle,
          description,
          descriptionMono,
          meta,
          trailing,
          children,
          wrap,
          interactiveButton: true,
        })}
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
      data-rk-interactive={onSelect !== undefined ? "true" : undefined}
      data-rk-disabled={disabled ? "true" : undefined}
      data-rk-trailing-reveal={trailingReveal === "hover" ? "hover" : undefined}
      {...(rest as HTMLAttributes<HTMLDivElement>)}
    >
      {renderRowBody({
        leading,
        title,
        subtitle,
        description,
        descriptionMono,
        meta,
        trailing,
        children,
        wrap,
        interactiveButton: false,
        onSelect,
        selectLabel,
        active,
        disabled,
      })}
    </div>
  );
}
