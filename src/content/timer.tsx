import { type OutputHTMLAttributes, type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { useRelativeClock } from "../lib/relative-clock";

export interface TimerProps extends Omit<OutputHTMLAttributes<HTMLOutputElement>, "children"> {
  readonly ref?: Ref<HTMLOutputElement>;
  /** Epoch milliseconds sampled with initialElapsed; also the deterministic SSR snapshot. */
  readonly referenceTime: number;
  readonly initialElapsed?: number;
  /** Omit for elapsed time; otherwise show a countdown in milliseconds. */
  readonly duration?: number;
  readonly running?: boolean;
  readonly resetKey?: string | number;
  readonly onEnd?: () => void;
  readonly format?: (milliseconds: number, direction: "elapsed" | "countdown") => ReactNode;
  readonly invalidLabel?: string;
}
interface Frame {
  config: string;
  generation: number;
  base: number;
  startedAt: number;
  running: boolean;
  hasRun: boolean;
  ended: boolean;
}
const safeTime = (n: number) => Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER;
function textTime(ms: number, countdown: boolean) {
  const seconds = Math.max(0, countdown ? Math.ceil(ms / 1000) : Math.floor(ms / 1000));
  const hours = Math.floor(seconds / 3600);
  return `${hours ? `${hours}:` : ""}${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
/** A display clock, with a shared visibility-aware scheduler and no live tick announcements. */
export function Timer({
  ref,
  referenceTime,
  initialElapsed = 0,
  duration,
  running = false,
  resetKey,
  onEnd,
  format,
  invalidLabel = "Invalid time",
  className,
  ...rest
}: TimerProps) {
  const valid =
    safeTime(referenceTime) &&
    safeTime(initialElapsed) &&
    initialElapsed >= 0 &&
    (duration === undefined || (safeTime(duration) && duration >= 0));
  const config = `${referenceTime}|${initialElapsed}|${duration}|${typeof resetKey}:${resetKey}`;
  const enabled = running && valid;
  const [frame, setFrame] = useState<Frame>(() => ({
    config,
    generation: 0,
    base: valid ? initialElapsed : 0,
    startedAt: valid ? referenceTime : 0,
    running: enabled,
    hasRun: enabled,
    ended: false,
  }));
  let active = frame;
  if (frame.config !== config) {
    active = {
      config,
      generation: frame.generation + 1,
      base: valid ? initialElapsed : 0,
      startedAt: typeof document === "undefined" ? referenceTime : Date.now(),
      running: enabled,
      hasRun: enabled,
      ended: false,
    };
    setFrame(active);
  } else if (frame.running !== enabled) {
    const now = typeof document === "undefined" ? referenceTime : Date.now();
    active = {
      ...frame,
      running: enabled,
      hasRun: frame.hasRun || enabled,
      startedAt: now,
      base: Math.min(
        Number.MAX_SAFE_INTEGER,
        frame.base + (frame.running && !frame.ended ? Math.max(0, now - frame.startedAt) : 0),
      ),
    };
    setFrame(active);
  }
  const now = useRelativeClock(valid ? referenceTime : 0, enabled && !active.ended);
  const elapsed =
    active.ended && duration !== undefined
      ? duration
      : Math.min(
          Number.MAX_SAFE_INTEGER,
          active.base + (active.running ? Math.max(0, now - active.startedAt) : 0),
        );
  const ms = duration === undefined ? elapsed : Math.max(0, duration - elapsed);
  const reachedEnd = valid && duration !== undefined && active.hasRun && elapsed >= duration;
  const generation = active.generation;
  const fired = useRef(-1);
  useEffect(() => {
    if (!reachedEnd || fired.current === generation) return;
    fired.current = generation;
    setFrame((previous) => (previous.generation === generation ? { ...previous, ended: true } : previous));
    onEnd?.();
  }, [reachedEnd, generation, onEnd]);
  return (
    <output
      {...rest}
      ref={ref}
      className={cx("rk-timer", className)}
      aria-live={rest["aria-live"] ?? "off"}
      aria-invalid={rest["aria-invalid"] || !valid || undefined}
      data-rk-running={(enabled && !active.ended) || undefined}
      data-rk-ended={active.ended || undefined}
    >
      {!valid
        ? invalidLabel
        : format
          ? format(ms, duration === undefined ? "elapsed" : "countdown")
          : textTime(ms, duration !== undefined)}
    </output>
  );
}
