import type { AnchorHTMLAttributes, HTMLAttributes, LabelHTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export type TextSize = "xs" | "sm" | "md" | "lg" | "xl";

export type TextTone =
  | "primary"
  | "secondary"
  | "muted"
  | "accent"
  | "success"
  | "info"
  | "warning"
  | "danger";

export type TextWeight = "normal" | "medium" | "semibold";

export type TextElement = "span" | "p" | "div" | "strong" | "em" | "small";

export type TextProps<E extends TextElement = "span"> = HTMLAttributes<HTMLElementTagNameMap[E]> & {
  readonly ref?: Ref<HTMLElementTagNameMap[E]>;
  readonly as?: E;
  readonly size?: TextSize;
  readonly tone?: TextTone;
  readonly weight?: TextWeight;
  readonly mono?: boolean;
  readonly tabular?: boolean;
  readonly uppercase?: boolean;
  readonly truncate?: boolean;
};

export function Text<E extends TextElement = "span">({
  ref,
  as,
  size = "md",
  tone = "primary",
  weight,
  mono = false,
  tabular = false,
  uppercase = false,
  truncate = false,
  title,
  className,
  ...rest
}: TextProps<E>) {
  const Tag = (as ?? "span") as "span";
  const resolvedTitle = title ?? (truncate && typeof rest.children === "string" ? rest.children : undefined);
  return (
    <Tag
      ref={ref as Ref<HTMLSpanElement>}
      title={resolvedTitle}
      className={cx("rk-text", className)}
      data-rk-size={size === "md" ? undefined : size}
      data-rk-tone={tone === "primary" ? undefined : tone}
      data-rk-weight={weight}
      data-rk-mono={mono ? "true" : undefined}
      data-rk-tabular={tabular ? "true" : undefined}
      data-rk-uppercase={uppercase ? "true" : undefined}
      data-rk-truncate={truncate ? "true" : undefined}
      {...(rest as HTMLAttributes<HTMLSpanElement>)}
    />
  );
}

export type HeadingLevel = 1 | 2 | 3 | 4;

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  readonly ref?: Ref<HTMLHeadingElement>;
  readonly level?: HeadingLevel;
  /** Visual size level (defaults to matching `level`) */
  readonly size?: HeadingLevel;
  readonly tone?: "primary" | "secondary";
  readonly mono?: boolean;
  readonly truncate?: boolean;
}

export function Heading({
  ref,
  level = 2,
  size,
  tone = "primary",
  mono = false,
  truncate = false,
  title,
  className,
  ...rest
}: HeadingProps) {
  const Tag = `h${level}` as const;
  const resolvedTitle = title ?? (truncate && typeof rest.children === "string" ? rest.children : undefined);
  return (
    <Tag
      ref={ref}
      title={resolvedTitle}
      className={cx("rk-heading", className)}
      data-rk-size={String(size ?? level)}
      data-rk-tone={tone === "primary" ? undefined : tone}
      data-rk-mono={mono ? "true" : undefined}
      data-rk-truncate={truncate ? "true" : undefined}
      {...rest}
    />
  );
}

interface LabelBaseProps {
  readonly tone?: "muted" | "secondary" | "primary" | "accent";
  readonly required?: boolean;
}

export type LabelProps =
  | (HTMLAttributes<HTMLSpanElement> &
      LabelBaseProps & {
        readonly ref?: Ref<HTMLSpanElement>;
        readonly as?: "span";
        readonly htmlFor?: undefined;
      })
  | (LabelHTMLAttributes<HTMLLabelElement> &
      LabelBaseProps & {
        readonly ref?: Ref<HTMLLabelElement>;
        readonly as?: "label";
        readonly htmlFor: string;
      });

export function Label(props: LabelProps) {
  if (props.htmlFor !== undefined) {
    const { ref, as: _as, htmlFor, tone = "muted", required = false, children, className, ...rest } = props;
    return (
      <label
        ref={ref}
        htmlFor={htmlFor}
        className={cx("rk-label", className)}
        data-rk-tone={tone === "muted" ? undefined : tone}
        {...rest}
      >
        {children}
        {required ? (
          <span className="rk-label-required" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
    );
  }

  const {
    ref,
    as: _as,
    htmlFor: _htmlFor,
    tone = "muted",
    required = false,
    children,
    className,
    ...rest
  } = props;
  return (
    <span
      ref={ref}
      className={cx("rk-label", className)}
      data-rk-tone={tone === "muted" ? undefined : tone}
      {...rest}
    >
      {children}
      {required ? (
        <span className="rk-label-required" aria-hidden="true">
          *
        </span>
      ) : null}
    </span>
  );
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly ref?: Ref<HTMLAnchorElement>;
  readonly tone?: "accent" | "primary" | "muted";
  readonly underline?: "hover" | "always" | "none";
  readonly external?: boolean;
}

function mergeExternalRel(rel: string | undefined): string {
  const tokens = new Set((rel ?? "").split(/\s+/).filter(Boolean));
  tokens.add("noopener");
  tokens.add("noreferrer");
  return Array.from(tokens).join(" ");
}

export function Link({
  ref,
  tone = "accent",
  underline = "hover",
  external = false,
  target,
  rel,
  className,
  ...rest
}: LinkProps) {
  return (
    <a
      ref={ref}
      className={cx("rk-link", className)}
      data-rk-tone={tone === "accent" ? undefined : tone}
      data-rk-underline={underline}
      target={target ?? (external ? "_blank" : undefined)}
      rel={external ? mergeExternalRel(rel) : rel}
      {...rest}
    />
  );
}
