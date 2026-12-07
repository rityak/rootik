import { type HTMLAttributes, type Ref, useEffect, useState } from "react";
import { cx } from "../lib/cx";

export type WindowControlsVariant = "minimal" | "windows" | "macos" | "auto";

type ResolvedWindowControlsVariant = "minimal" | "windows" | "macos";

export interface WindowControlsLabels {
  readonly minimize?: string;
  readonly maximize?: string;
  readonly restore?: string;
  readonly close?: string;
}

export interface WindowControlsProps extends HTMLAttributes<HTMLDivElement> {
  readonly ref?: Ref<HTMLDivElement>;
  /**
   * Visual preset for window buttons.
   * Defaults to `"minimal"` (SSR-safe neutral icons without flash before host platform arrives).
   * `"auto"` resolves to `"macos"` or `"windows"` on the client after mount.
   */
  readonly variant?: WindowControlsVariant;
  readonly maximized?: boolean;
  readonly onMinimize?: () => void;
  readonly onMaximize?: () => void;
  readonly onClose?: () => void;
  readonly hideMinimize?: boolean;
  readonly hideMaximize?: boolean;
  readonly hideClose?: boolean;
  readonly disabled?: boolean;
  readonly labels?: WindowControlsLabels;
}

function detectClientPlatform(): ResolvedWindowControlsVariant {
  if (typeof navigator === "undefined") {
    return "minimal";
  }
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const raw = (nav.userAgentData?.platform || navigator.platform || navigator.userAgent || "").toLowerCase();
  if (raw.includes("mac")) {
    return "macos";
  }
  return "windows";
}

export function WindowControls({
  ref,
  variant = "minimal",
  maximized = false,
  onMinimize,
  onMaximize,
  onClose,
  hideMinimize = false,
  hideMaximize = false,
  hideClose = false,
  disabled = false,
  labels,
  className,
  ...rest
}: WindowControlsProps) {
  const [detected, setDetected] = useState<ResolvedWindowControlsVariant>("minimal");

  useEffect(() => {
    if (variant === "auto") {
      setDetected(detectClientPlatform());
    }
  }, [variant]);

  const resolved: ResolvedWindowControlsVariant = variant === "auto" ? detected : variant;
  const minLabel = labels?.minimize ?? "Minimize";
  const maxLabel = maximized ? (labels?.restore ?? "Restore") : (labels?.maximize ?? "Maximize");
  const closeLabel = labels?.close ?? "Close";

  const minBtn = !hideMinimize ? (
    <button
      key="min"
      type="button"
      className="rk-win-btn"
      data-rk-action="minimize"
      aria-label={minLabel}
      title={minLabel}
      disabled={disabled}
      onClick={onMinimize}
    >
      <svg
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M2.5 6h7" />
      </svg>
    </button>
  ) : null;

  const maxBtn = !hideMaximize ? (
    <button
      key="max"
      type="button"
      className="rk-win-btn"
      data-rk-action="maximize"
      aria-label={maxLabel}
      title={maxLabel}
      disabled={disabled}
      onClick={onMaximize}
    >
      {resolved === "macos" ? (
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M3.5 8.5 8.5 3.5M5 3.5h3.5V7M7 8.5H3.5V5" />
        </svg>
      ) : maximized ? (
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2.5" y="4" width="5.5" height="5.5" rx="0.6" />
          <path d="M4.2 4V2.8c0-.3.2-.5.5-.5h4.5c.3 0 .5.2.5.5v4.5c0 .3-.2.5-.5.5H8" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="2.75" y="2.75" width="6.5" height="6.5" rx="0.7" />
        </svg>
      )}
    </button>
  ) : null;

  const closeBtn = !hideClose ? (
    <button
      key="close"
      type="button"
      className="rk-win-btn"
      data-rk-action="close"
      aria-label={closeLabel}
      title={closeLabel}
      disabled={disabled}
      onClick={onClose}
    >
      <svg
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M3 3l6 6M9 3 3 9" />
      </svg>
    </button>
  ) : null;

  const ordered = resolved === "macos" ? [closeBtn, minBtn, maxBtn] : [minBtn, maxBtn, closeBtn];

  return (
    <div
      ref={ref}
      className={cx("rk-window-controls", className)}
      data-rk-variant={resolved}
      data-rk-no-drag=""
      {...rest}
    >
      {ordered}
    </div>
  );
}
