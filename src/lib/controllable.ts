import { useState } from "react";

/** Private state ownership shared by form controls; reset does not emit a user change. */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void,
) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value === undefined ? internal : value;
  return {
    current,
    set(next: T) {
      if (value === undefined) setInternal(next);
      if (!Object.is(current, next)) onChange?.(next);
    },
    reset(next = defaultValue) {
      if (value === undefined) setInternal(next);
      return value === undefined ? next : value;
    },
  };
}
