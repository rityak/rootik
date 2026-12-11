import type { HTMLAttributes, ReactNode, Ref } from "react";
import type { FeedbackTone } from "../feedback/range";
import { cx } from "../lib/cx";

export interface TimelineItem {
  readonly id: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly time?: ReactNode;
  readonly dateTime?: string;
  readonly tone?: FeedbackTone;
  readonly current?: boolean;
  readonly statusLabel?: string;
}
export interface TimelineProps extends Omit<HTMLAttributes<HTMLOListElement>, "children"> {
  readonly ref?: Ref<HTMLOListElement>;
  readonly items: readonly TimelineItem[];
}
export function Timeline({ ref, items, className, ...rest }: TimelineProps) {
  return (
    <ol ref={ref} className={cx("rk-timeline", className)} {...rest}>
      {items.map((item) => (
        <li
          key={item.id}
          className="rk-timeline-item rk-feedback-tone"
          data-rk-tone={item.tone}
          aria-current={item.current ? "step" : undefined}
        >
          <span className="rk-timeline-marker" aria-hidden="true" />
          <div className="rk-timeline-content">
            <div className="rk-timeline-heading">
              <span>{item.title}</span>
              {item.time != null ? <time dateTime={item.dateTime}>{item.time}</time> : null}
            </div>
            {item.statusLabel ? <span className="rk-sr-only">{item.statusLabel}</span> : null}
            {item.description != null ? (
              <div className="rk-timeline-description">{item.description}</div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
