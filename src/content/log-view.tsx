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
  /** Optional source whitelist filter (matches `entry.source`) */
  readonly sources?: readonly string[];
  readonly maxEntries?: number;
  readonly maxHeight?: number | string;
  /** Optional reference epoch for relative time formatting; when omitted, raw string timestamps render directly */
  readonly referenceNow?: number;
  readonly locale?: string;
  /** Collapse messages longer than this character threshold into a native `<details>` disclosure (0 disables) */
  readonly collapseLength?: number;
  readonly expandLabel?: string;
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

const LEVEL_SHORT: Readonly<Record<LogLevel, string>> = {
  trace: "trace",
  debug: "debug",
  info: "info",
  warning: "warn",
  error: "error",
};

function matchesEntry(
  entry: LogEntry,
  levels: readonly LogLevel[] | undefined,
  sources: readonly string[] | undefined,
  normalizedQuery: string,
): boolean {
  if (levels && (!entry.level || !levels.includes(entry.level))) {
    return false;
  }
  if (sources && entry.source !== undefined && !sources.includes(entry.source)) {
    return false;
  }
  if (!normalizedQuery) {
    return true;
  }
  return [entry.message, entry.source, entry.level, typeof entry.time === "string" ? entry.time : undefined]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase()
    .includes(normalizedQuery);
}

export function LogView({
  ref,
  entries,
  query = "",
  levels,
  sources,
  maxEntries = 500,
  maxHeight = "24em",
  referenceNow,
  locale = "en",
  collapseLength = 0,
  expandLabel = "Show full message",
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
  const normalizedQuery = query.trim().toLocaleLowerCase();

  useEffect(() => {
    const added = entries.filter(
      (entry) => !previousIds.current.has(entry.id) && matchesEntry(entry, levels, sources, normalizedQuery),
    ).length;
    previousIds.current = new Set(entries.map((entry) => entry.id));
    if (follow.current) setUnread(0);
    else if (added) setUnread((count) => count + added);
  }, [entries, levels, sources, normalizedQuery, follow.current]);

  if (!uniqueIds(entries.map((entry) => entry.id))) {
    return (
      <Callout role="alert" tone="danger">
        {invalidDataLabel}
      </Callout>
    );
  }

  const limit = Number.isFinite(maxEntries) ? Math.max(1, Math.floor(maxEntries)) : 500;
  const shown = entries
    .filter((entry) => matchesEntry(entry, levels, sources, normalizedQuery))
    .slice(-limit);
  const hasSourceColumn = shown.some((entry) => entry.source !== undefined);
  const shouldCollapse = Number.isFinite(collapseLength) && collapseLength > 0 && !normalizedQuery;

  return (
    <div className={cx("rk-log-view", className)} data-rk-has-source={hasSourceColumn ? "true" : undefined}>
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
            shown.map((entry) => {
              const body = <Highlight text={entry.message} query={query} />;
              const timeNode =
                entry.time === undefined ? (
                  <span className="rk-log-time">—</span>
                ) : referenceNow !== undefined &&
                  (typeof entry.time === "number" || !Number.isNaN(Date.parse(entry.time))) ? (
                  <span className="rk-log-time">
                    <RelativeTime
                      date={entry.time}
                      now={referenceNow}
                      locale={locale}
                      invalidLabel={invalidTimeLabel}
                    />
                  </span>
                ) : (
                  <span className="rk-log-time">{entry.time}</span>
                );

              return (
                <li key={entry.id} data-rk-scroll-anchor={entry.id} data-rk-level={entry.level}>
                  {timeNode}
                  <span className="rk-log-level" data-rk-level={entry.level ?? "raw"}>
                    {entry.level ? LEVEL_SHORT[entry.level] : "raw"}
                  </span>
                  {hasSourceColumn ? <span className="rk-log-source">{entry.source ?? ""}</span> : null}
                  <span className="rk-log-message">
                    {shouldCollapse && entry.message.length > collapseLength ? (
                      <details className="rk-log-details">
                        <summary>
                          {entry.message.slice(0, Math.max(40, Math.floor(collapseLength * 0.65)))}…{" "}
                          <span className="rk-log-expand">{expandLabel}</span>
                        </summary>
                        {body}
                      </details>
                    ) : (
                      body
                    )}
                  </span>
                </li>
              );
            })
          ) : (
            <li className="rk-log-empty">{emptyLabel}</li>
          )}
        </ol>
      </StickToBottom>
      {formatNewEntries ? <span role="status">{formatNewEntries(unread)}</span> : null}
    </div>
  );
}
