import { type HTMLAttributes, type Ref, useEffect, useRef, useState } from "react";
import { uniqueIds } from "../data/table-model";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { StickToBottom } from "../primitives/stick-to-bottom";
import { Callout } from "../typography/callout";
import { Highlight } from "./highlight";
import { RelativeTime } from "./relative-time";
export type LogLevel = "trace" | "debug" | "info" | "warning" | "error";
export interface LogEntry {
  readonly id: string;
  readonly message: string;
  readonly level?: LogLevel;
  readonly time?: string | number;
  readonly source?: string;
}
export interface LogViewProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly entries: readonly LogEntry[];
  readonly query?: string;
  readonly levels?: readonly LogLevel[];
  readonly maxEntries?: number;
  readonly maxHeight?: number | string;
  readonly referenceNow: number;
  readonly locale?: string;
  readonly following?: boolean;
  readonly defaultFollowing?: boolean;
  readonly onFollowingChange?: (value: boolean) => void;
  readonly label?: string;
  readonly resumeLabel?: string;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
  readonly invalidTimeLabel?: string;
  readonly historyRemovedLabel?: string;
  readonly formatNewEntries?: (count: number) => string;
}
export function LogView({
  ref,
  entries,
  query = "",
  levels,
  maxEntries = 500,
  maxHeight = "24em",
  referenceNow,
  locale = "en",
  following,
  defaultFollowing = true,
  onFollowingChange,
  label = "Event log",
  resumeLabel = "Jump to latest",
  emptyLabel = "No log entries",
  invalidDataLabel = "Log IDs must be unique",
  invalidTimeLabel,
  historyRemovedLabel,
  formatNewEntries,
  className,
  ...rest
}: LogViewProps) {
  const follow = useControllableState(following, defaultFollowing, onFollowingChange);
  const previousIds = useRef(new Set(entries.map((entry) => entry.id)));
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    const added = entries.filter(
      (entry) =>
        !previousIds.current.has(entry.id) &&
        (!levels || (!!entry.level && levels.includes(entry.level))) &&
        entry.message.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
    ).length;
    previousIds.current = new Set(entries.map((entry) => entry.id));
    if (follow.current) setUnread(0);
    else if (added) setUnread((count) => count + added);
  }, [entries, levels, query, follow.current]);
  if (!uniqueIds(entries.map((entry) => entry.id)))
    return (
      <Callout role="alert" tone="danger">
        {invalidDataLabel}
      </Callout>
    );
  const limit = Number.isFinite(maxEntries) ? Math.max(1, Math.floor(maxEntries)) : 500;
  const shown = entries
    .filter(
      (entry) =>
        (!levels || (!!entry.level && levels.includes(entry.level))) &&
        entry.message.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
    )
    .slice(-limit);
  return (
    <div className={cx("rk-log-view", className)}>
      <StickToBottom
        {...rest}
        ref={ref}
        role="log"
        aria-label={label}
        aria-live="off"
        following={follow.current}
        defaultFollowing={defaultFollowing}
        onFollowingChange={follow.set}
        maxHeight={maxHeight}
        resumeLabel={resumeLabel}
        historyRemovedLabel={historyRemovedLabel}
      >
        <ol className="rk-log-lines">
          {shown.length ? (
            shown.map((entry) => (
              <li key={entry.id} data-rk-scroll-anchor={entry.id} data-rk-level={entry.level}>
                <span className="rk-log-meta">
                  {entry.time !== undefined ? (
                    <RelativeTime
                      date={entry.time}
                      now={referenceNow}
                      locale={locale}
                      invalidLabel={invalidTimeLabel}
                    />
                  ) : null}
                  {entry.level ? <span>{entry.level}</span> : null}
                  {entry.source ? <span>{entry.source}</span> : null}
                </span>
                <span className="rk-log-message">
                  <Highlight text={entry.message} query={query} />
                </span>
              </li>
            ))
          ) : (
            <li>{emptyLabel}</li>
          )}
        </ol>
      </StickToBottom>
      {formatNewEntries ? <span role="status">{formatNewEntries(unread)}</span> : null}
    </div>
  );
}
