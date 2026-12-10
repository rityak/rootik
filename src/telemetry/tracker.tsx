import { useState } from "react";
import { uniqueIds } from "../data/table-model";
import { cx } from "../lib/cx";
import { Toolbar, type ToolbarProps } from "../navigation/toolbar";
import { Callout } from "../typography/callout";
import type { TelemetryTone } from "./sparkline";
export interface TrackerItem {
  readonly id: string;
  readonly label: string;
  readonly status: string;
  readonly tone?: TelemetryTone | "muted";
  readonly marker?: string;
  readonly disabled?: boolean;
}
export interface TrackerProps extends Omit<ToolbarProps, "children"> {
  readonly items: readonly TrackerItem[];
  readonly onItemActivate?: (id: string) => void;
  readonly emptyLabel?: string;
  readonly invalidDataLabel?: string;
}
const markers: Partial<Record<NonNullable<TrackerItem["tone"]>, string>> = {
  success: "✓",
  warning: "!",
  danger: "×",
  muted: "?",
};
export function Tracker({
  items,
  label = "Interval status",
  onItemActivate,
  emptyLabel = "No intervals",
  invalidDataLabel = "Interval IDs must be unique",
  className,
  ...rest
}: TrackerProps) {
  const [inspected, setInspected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const valid = uniqueIds(items.map((item) => item.id));
  const rows = valid ? items : [];
  const current =
    rows.find((item) => item.id === (hovered ?? inspected)) ?? rows.find((item) => !item.disabled) ?? rows[0];
  return (
    <Toolbar {...rest} label={label} className={cx("rk-tracker", className)}>
      {!valid ? (
        <Callout role="alert" tone="danger">
          {invalidDataLabel}
        </Callout>
      ) : !rows.length ? (
        <span className="rk-chart-empty-inline">{emptyLabel}</span>
      ) : (
        <>
          <div className="rk-tracker-cells" onPointerLeave={() => setHovered(null)}>
            {rows.map((item) => (
              <button
                key={item.id}
                type="button"
                className="rk-tracker-cell rk-chart-tone"
                data-rk-item={item.id}
                data-rk-tone={item.tone ?? "muted"}
                aria-label={`${item.label}: ${item.status}`}
                title={`${item.label}: ${item.status}`}
                disabled={item.disabled}
                onFocus={() => {
                  setHovered(null);
                  setInspected(item.id);
                }}
                onPointerEnter={() => setHovered(item.id)}
                onClick={() => {
                  setInspected(item.id);
                  onItemActivate?.(item.id);
                }}
              >
                <span aria-hidden="true">{item.marker ?? markers[item.tone ?? "muted"] ?? "•"}</span>
              </button>
            ))}
          </div>
          <div className="rk-tracker-hud" aria-live="off">
            <span>{current?.label}</span>
            <strong>{current?.status}</strong>
          </div>
        </>
      )}
    </Toolbar>
  );
}
