import { Fragment, type HTMLAttributes, type Ref } from "react";
import { cx } from "../lib/cx";

export interface HighlightProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly text: string;
  readonly query: string | readonly string[];
}
/** Literal, case-insensitive matches. Text is always rendered as React text. */
export function Highlight({ ref, text, query, className, ...rest }: HighlightProps) {
  const terms = [...new Set((typeof query === "string" ? [query] : query).filter(Boolean))]
    .sort((a, b) => b.length - a.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const matches = terms.length ? [...text.matchAll(new RegExp(terms.join("|"), "giu"))] : [];
  let offset = 0;
  const parts = matches.map((match) => {
    const before = text.slice(offset, match.index);
    offset = match.index + match[0].length;
    return (
      <Fragment key={match.index}>
        {before}
        <mark>{match[0]}</mark>
      </Fragment>
    );
  });
  return (
    <span ref={ref} className={cx("rk-highlight", className)} {...rest}>
      {parts}
      {text.slice(offset)}
    </span>
  );
}
