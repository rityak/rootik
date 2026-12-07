import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";
import { ScrollArea } from "../primitives/scroll-area";

export interface CodeProps extends HTMLAttributes<HTMLElement> {
  readonly ref?: Ref<HTMLElement>;
}

export function Code({ ref, className, ...rest }: CodeProps) {
  return <code ref={ref} className={cx("rk-code", className)} {...rest} />;
}

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  readonly ref?: Ref<HTMLElement>;
}

export function Kbd({ ref, className, ...rest }: KbdProps) {
  return <kbd ref={ref} className={cx("rk-kbd", className)} {...rest} />;
}

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  readonly ref?: Ref<HTMLDivElement>;
  /** Raw code string (used when `showLineNumbers` is enabled or as convenient shorthand) */
  readonly code?: string;
  /** Optional language tag displayed in the header (e.g. "ts", "toml", "bash") */
  readonly language?: string;
  /** Optional filename or title displayed in the header */
  readonly title?: ReactNode;
  /** Right-side slot in the header (e.g. copy button in Stage 3) */
  readonly actions?: ReactNode;
  /** Renders tabular line numbers when `code` string is provided */
  readonly showLineNumbers?: boolean;
}

export function CodeBlock({
  ref,
  code,
  language,
  title,
  actions,
  showLineNumbers = false,
  children,
  className,
  ...rest
}: CodeBlockProps) {
  const hasHeader = Boolean(title || language || (actions != null && actions !== false));
  const lines =
    code !== undefined && showLineNumbers
      ? code
          .replace(/\n$/, "")
          .split("\n")
          .map((text, n) => ({ num: n + 1, text }))
      : null;

  return (
    <div ref={ref} className={cx("rk-code-block", className)} {...rest}>
      {hasHeader ? (
        <div className="rk-code-block-header">
          <span className="rk-code-block-title">{title ?? language}</span>
          <span className="rk-code-block-header-end">
            {title && language ? <span className="rk-code-block-lang">{language}</span> : null}
            {actions}
          </span>
        </div>
      ) : null}
      <ScrollArea axis="x">
        <pre className="rk-code-block-pre">
          {lines ? (
            <code className="rk-code-block-lines">
              {lines.map((entry) => (
                <span key={`line-${entry.num}`} className="rk-code-block-line">
                  <span className="rk-code-block-ln" aria-hidden="true">
                    {entry.num}
                  </span>
                  <span className="rk-code-block-src">{entry.text.length > 0 ? entry.text : " "}</span>
                </span>
              ))}
            </code>
          ) : (
            <code>{children ?? code}</code>
          )}
        </pre>
      </ScrollArea>
    </div>
  );
}
