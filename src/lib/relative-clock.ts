import { useCallback, useSyncExternalStore } from "react";

interface Clock {
  now: number;
  listeners: Set<() => void>;
  timer: ReturnType<typeof setInterval> | undefined;
  destroy: () => void;
}
const clocks = new WeakMap<Document, Clock>();
function getClock(doc: Document, reference: number) {
  let clock = clocks.get(doc);
  if (clock) return clock;
  clock = { now: reference, listeners: new Set(), timer: undefined, destroy: () => {} };
  clocks.set(doc, clock);
  return clock;
}
export function useRelativeClock(reference: number, enabled: boolean) {
  const doc = enabled && typeof document !== "undefined" ? document : null;
  const clock = doc ? getClock(doc, reference) : null;
  const subscribe = useCallback(
    (listener: () => void) => {
      if (!clock || !doc) return () => {};
      clock.listeners.add(listener);
      if (clock.listeners.size === 1) {
        const publish = () => {
          clock.now = Date.now();
          for (const update of clock.listeners) update();
        };
        const visibility = () => {
          clearInterval(clock.timer);
          clock.timer = undefined;
          if (!doc.hidden) {
            publish();
            clock.timer = setInterval(publish, 1000);
          }
        };
        doc.addEventListener("visibilitychange", visibility);
        clock.destroy = () => {
          clearInterval(clock.timer);
          doc.removeEventListener("visibilitychange", visibility);
        };
        visibility();
      }
      return () => {
        clock.listeners.delete(listener);
        if (!clock.listeners.size) clock.destroy();
      };
    },
    [clock, doc],
  );
  return useSyncExternalStore(
    subscribe,
    () => clock?.now ?? reference,
    () => reference,
  );
}
