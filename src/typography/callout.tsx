import type { BlockquoteHTMLAttributes, HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface BlockquoteProps extends BlockquoteHTMLAttributes<HTMLQuoteElement> {
  readonly ref?: Ref<HTMLQuoteElement>;
  readonly tone?: "accent" | "neutral" | "secondary" | "warning";
  /** Optional author or source citation rendered below the quote */
  readonly caption?: ReactNode;
}

export function Blockquote({ ref, tone = "accent", caption, children, className, ...rest }: BlockquoteProps) {
  const hasCaption = caption != null && caption !== false;
  return (
    <blockquote
      ref={ref}
      className={cx("rk-blockquote", className)}
      data-rk-tone={tone === "accent" ? undefined : tone}
      {...rest}
    >
      <div>{children}</div>
      {hasCaption ? (
        <cite className="rk-blockquote-cite">
          {"—\u00A0"}
          {caption}
        </cite>
      ) : null}
    </blockquote>
  );
}

export type CalloutTone = "note" | "info" | "success" | "warning" | "danger";

export interface CalloutProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  readonly ref?: Ref<HTMLElement>;
  readonly tone?: CalloutTone;
  readonly title?: ReactNode;
  readonly icon?: ReactNode;
}

export function Callout({ ref, tone = "note", title, icon, children, className, ...rest }: CalloutProps) {
  const hasTitle = title != null && title !== false;
  const hasIcon = icon != null && icon !== false;
  const hasHeader = hasTitle || hasIcon;
  return (
    <aside ref={ref} className={cx("rk-callout", className)} data-rk-tone={tone} {...rest}>
      {hasHeader ? (
        <div className="rk-callout-header">
          {hasIcon ? icon : null}
          {hasTitle ? <span className="rk-callout-title">{title}</span> : null}
        </div>
      ) : null}
      <div className="rk-callout-body">{children}</div>
    </aside>
  );
}
