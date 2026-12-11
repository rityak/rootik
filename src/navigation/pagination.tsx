import type { HTMLAttributes, MouseEvent, Ref } from "react";
import { Button } from "../controls/button";
import { cx } from "../lib/cx";

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "onChange"> {
  readonly ref?: Ref<HTMLElement>;
  readonly page: number;
  readonly pageCount: number;
  readonly onPageChange?: (page: number) => void;
  readonly getPageHref?: (page: number) => string;
  readonly label?: string;
  readonly previousLabel?: string;
  readonly nextLabel?: string;
  readonly getPageLabel?: (page: number) => string;
}
const pageLabel = (page: number) => `Page ${page}`;
export function Pagination({
  ref,
  page,
  pageCount,
  onPageChange,
  getPageHref,
  label = "Pagination",
  previousLabel = "Previous page",
  nextLabel = "Next page",
  getPageLabel = pageLabel,
  className,
  ...rest
}: PaginationProps) {
  const count = Number.isFinite(pageCount) ? Math.max(0, Math.floor(pageCount)) : 0;
  if (!count) return null;
  const current = Math.min(count, Math.max(1, Number.isFinite(page) ? Math.floor(page) : 1));
  const start = Math.max(1, Math.min(current - 1, count - 2));
  const pages = [...new Set([1, count, start, start + 1, start + 2])]
    .filter((value) => value >= 1 && value <= count)
    .sort((a, b) => a - b);
  const control = (target: number, content: string, name: string, disabled = false, active = false) => {
    if (getPageHref && !disabled)
      return (
        <a
          className="rk-pagination-link"
          href={getPageHref(target)}
          aria-label={name}
          aria-current={active ? "page" : undefined}
          onClick={(event: MouseEvent<HTMLAnchorElement>) => {
            if (
              onPageChange &&
              !event.defaultPrevented &&
              event.button === 0 &&
              !event.metaKey &&
              !event.ctrlKey &&
              !event.altKey &&
              !event.shiftKey
            ) {
              event.preventDefault();
              onPageChange(target);
            }
          }}
        >
          {content}
        </a>
      );
    return (
      <Button
        aria-label={name}
        aria-current={active ? "page" : undefined}
        variant={active ? "soft" : "ghost"}
        disabled={disabled}
        onClick={() => onPageChange?.(target)}
      >
        {content}
      </Button>
    );
  };
  return (
    <nav ref={ref} aria-label={label} className={cx("rk-pagination", className)} {...rest}>
      {control(current - 1, "‹", previousLabel, current === 1)}
      {pages.map((value, index) => (
        <span className="rk-pagination-entry" key={value}>
          {index > 0 && value - (pages[index - 1] ?? value) > 1 ? (
            <span className="rk-pagination-gap" aria-hidden="true">
              …
            </span>
          ) : null}
          {control(value, String(value), getPageLabel(value), false, value === current)}
        </span>
      ))}
      {control(current + 1, "›", nextLabel, current === count)}
    </nav>
  );
}
