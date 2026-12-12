import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface HeroBandProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  readonly ref?: Ref<HTMLElement>;
  /** Primary tactile control on the left (e.g. PowerButton tile or status icon) */
  readonly leading?: ReactNode;
  /** Main status or section headline */
  readonly title?: ReactNode;
  /** Quiet inline metadata beside the title (e.g. uptime "1 h 39 m") */
  readonly titleMeta?: ReactNode;
  /** Secondary single-line summary below the title (e.g. active route, protocol, latency) */
  readonly description?: ReactNode;
  /** Right-side primary controls (e.g. SegmentedControl mode switch) */
  readonly end?: ReactNode;
  /** Secondary metadata directly beneath `end` (e.g. copyable address + inline sparkline) */
  readonly endMeta?: ReactNode;
  /** Show subtle bottom hairline divider (default: true) */
  readonly bordered?: boolean;
}

/**
 * Seamless top status/control strip designed to sit directly beneath `TopBar` inside
 * a unified single-window desktop client or modern web panel — no card border or nested box.
 */
export function HeroBand({
  ref,
  leading,
  title,
  titleMeta,
  description,
  end,
  endMeta,
  bordered = true,
  children,
  className,
  ...rest
}: HeroBandProps) {
  const hasLeading = leading != null && leading !== false;
  const hasTitle = title != null && title !== false;
  const hasTitleMeta = titleMeta != null && titleMeta !== false;
  const hasDesc = description != null && description !== false;
  const hasEnd = end != null && end !== false;
  const hasEndMeta = endMeta != null && endMeta !== false;

  return (
    <section
      ref={ref}
      className={cx("rk-hero-band", className)}
      data-rk-bordered={bordered ? "true" : "false"}
      {...rest}
    >
      {children ?? (
        <>
          <div className="rk-hero-band-start">
            {hasLeading ? <div className="rk-hero-band-leading">{leading}</div> : null}
            <div className="rk-hero-band-copy">
              {hasTitle || hasTitleMeta ? (
                <div className="rk-hero-band-heading">
                  {hasTitle ? <span className="rk-hero-band-title">{title}</span> : null}
                  {hasTitleMeta ? <span className="rk-hero-band-meta">{titleMeta}</span> : null}
                </div>
              ) : null}
              {hasDesc ? <div className="rk-hero-band-desc">{description}</div> : null}
            </div>
          </div>
          {hasEnd || hasEndMeta ? (
            <div className="rk-hero-band-end">
              {hasEnd ? <div className="rk-hero-band-controls">{end}</div> : null}
              {hasEndMeta ? <div className="rk-hero-band-end-meta">{endMeta}</div> : null}
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
