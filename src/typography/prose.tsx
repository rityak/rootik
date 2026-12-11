import type { HTMLAttributes, Ref } from "react";
import { cx } from "../lib/cx";

export type ProseMeasure = "default" | "wide" | "none";

export interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /** Controls line-length cap on prose text blocks ("default" = 58ch / 60-75 chars, "wide" = 72ch, "none") */
  readonly measure?: ProseMeasure;
}

/**
 * Styles standard semantic HTML emitted by Markdown parsers (react-markdown, marked, MDX)
 * in Rootik's monolithic OKLCH aesthetic.
 */
export function Prose({ ref, measure = "default", className, ...rest }: ProseProps) {
  return (
    <div
      ref={ref}
      className={cx("rk-prose", className)}
      data-rk-measure={measure === "default" ? undefined : measure}
      {...rest}
    />
  );
}
