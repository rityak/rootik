import { type ReactNode, useEffect, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { Button, type ButtonProps } from "./button";

export interface CopyButtonProps extends Omit<ButtonProps, "value"> {
  readonly value: string | (() => string | Promise<string>);
  /** Quiet inline text-style copy trigger (e.g. clickable address `127.0.0.1:2080`) with zero button box */
  readonly inline?: boolean;
  /** Render the label in monospace tabular numerals (automatically enabled when `inline` is true) */
  readonly mono?: boolean;
  readonly copiedLabel?: ReactNode;
  readonly errorLabel?: ReactNode;
  readonly copyingLabel?: ReactNode;
  readonly resetDelay?: number;
  readonly onCopied?: (value: string) => void;
  readonly onCopyError?: (error: unknown) => void;
}
export function CopyButton({
  value,
  inline = false,
  mono,
  copiedLabel = "Copied",
  errorLabel = "Copy failed",
  copyingLabel = "Copying…",
  resetDelay = 1800,
  onCopied,
  onCopyError,
  children = "Copy",
  variant,
  className,
  onClick,
  loading,
  ...rest
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "pending" | "copied" | "error">("idle");
  const alive = useRef(false);
  const generation = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // biome-ignore lint/correctness/useExhaustiveDependencies: Changing the copied value invalidates pending writes and timers.
  useEffect(() => {
    alive.current = true;
    generation.current += 1;
    setStatus("idle");
    return () => {
      alive.current = false;
      generation.current += 1;
      clearTimeout(timer.current);
    };
  }, [value]);
  const announcement =
    status === "copied"
      ? copiedLabel
      : status === "error"
        ? errorLabel
        : status === "pending"
          ? copyingLabel
          : "";
  return (
    <>
      <Button
        variant={variant ?? (inline ? "ghost" : "secondary")}
        {...rest}
        className={cx(inline && "rk-copy-inline", className)}
        data-rk-mono={(mono ?? inline) ? "true" : undefined}
        data-rk-tabular={(mono ?? inline) ? "true" : undefined}
        data-rk-copy-state={status === "idle" ? undefined : status}
        loading={loading || status === "pending"}
        onClick={async (event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          clearTimeout(timer.current);
          const token = ++generation.current;
          setStatus("pending");
          const finish = (next: "copied" | "error") => {
            if (!alive.current || token !== generation.current) return false;
            setStatus(next);
            timer.current = setTimeout(
              () => {
                if (alive.current && token === generation.current) setStatus("idle");
              },
              Number.isFinite(resetDelay) ? Math.max(0, resetDelay) : 1800,
            );
            return true;
          };
          let copiedText = "";
          try {
            if (!navigator.clipboard?.writeText) throw new Error("Clipboard is unavailable");
            copiedText = typeof value === "function" ? await value() : value;
            if (!alive.current || token !== generation.current) return;
            await navigator.clipboard.writeText(copiedText);
          } catch (error) {
            if (finish("error")) onCopyError?.(error);
            return;
          }
          if (finish("copied")) onCopied?.(copiedText);
        }}
      >
        {status === "copied" ? copiedLabel : status === "error" ? errorLabel : children}
      </Button>
      <span role="status" className="rk-sr-only">
        {announcement}
      </span>
    </>
  );
}
