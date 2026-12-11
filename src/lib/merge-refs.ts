import { type Ref, type RefCallback, useCallback, useRef } from "react";

/** Merges multiple React 19 refs (callback, cleanup-returning callback, or ref object). */
export function mergeRefs<T>(...refs: readonly (Ref<T> | undefined)[]): RefCallback<T> {
  return (node: T | null) => {
    const cleanups: (() => void)[] = [];
    for (const ref of refs) {
      if (!ref) {
        continue;
      }
      if (typeof ref === "function") {
        const result = ref(node);
        if (typeof result === "function") {
          cleanups.push(result);
        } else if (node !== null) {
          cleanups.push(() => {
            ref(null);
          });
        }
      } else {
        (ref as { current: T | null }).current = node;
        if (node !== null) {
          cleanups.push(() => {
            (ref as { current: T | null }).current = null;
          });
        }
      }
    }
    if (cleanups.length > 0) {
      return () => {
        for (const fn of cleanups) {
          fn();
        }
      };
    }
    return undefined;
  };
}

/** Stable React 19 merged ref callback that avoids detach/re-attach churn across re-renders. */
export function useMergedRefs<T>(...refs: readonly (Ref<T> | undefined)[]): RefCallback<T> {
  const latest = useRef(refs);
  latest.current = refs;

  return useCallback<RefCallback<T>>((node) => mergeRefs(...latest.current)(node), []);
}
