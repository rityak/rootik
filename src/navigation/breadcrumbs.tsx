import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface BreadcrumbItem {
  readonly id: string;
  readonly label: ReactNode;
  readonly href?: string;
}
export interface BreadcrumbsProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  readonly ref?: Ref<HTMLElement>;
  readonly items: readonly BreadcrumbItem[];
  readonly label?: string;
  readonly separator?: ReactNode;
}
export function Breadcrumbs({
  ref,
  items,
  label = "Breadcrumbs",
  separator = "/",
  className,
  ...rest
}: BreadcrumbsProps) {
  return (
    <nav ref={ref} aria-label={label} className={cx("rk-breadcrumbs", className)} {...rest}>
      <ol>
        {items.map((item, index) => (
          <li key={item.id}>
            {index > 0 ? (
              <span className="rk-breadcrumb-separator" aria-hidden="true">
                {separator}
              </span>
            ) : null}
            {item.href ? (
              <a href={item.href} aria-current={index === items.length - 1 ? "page" : undefined}>
                {item.label}
              </a>
            ) : (
              <span aria-current={index === items.length - 1 ? "page" : undefined}>{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
