import {
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useRef,
  useState,
} from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";

export interface SlashFilterProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  readonly ref?: Ref<HTMLInputElement>;
  /** `bar` spans edge-to-edge with a 1px bottom hairline; `inline` renders inside a recessed border box */
  readonly variant?: "bar" | "inline";
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  /** Leading prompt glyph (defaults to `/`) */
  readonly prefix?: ReactNode;
  /** Right-side slot for bracket filter toggles (e.g. `[Route: All]`, `[Exit: DE-FRA-02]`) */
  readonly filters?: ReactNode;
  /**
   * Optional global keyboard shortcut that focuses the filter input when pressed outside
   * editable fields (e.g. `hotkey="/"`). Off by default (`false`) to avoid unexpected global listeners.
   */
  readonly hotkey?: string | false;
  readonly clearLabel?: string;
  readonly wrapperClassName?: string;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function SlashFilter({
  ref,
  variant = "bar",
  value,
  defaultValue = "",
  onValueChange,
  onChange,
  onKeyDown,
  prefix = "/",
  filters,
  hotkey = false,
  clearLabel = "Clear filter",
  placeholder = "Filter...",
  disabled = false,
  className,
  wrapperClassName,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...rest
}: SlashFilterProps) {
  const innerRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(innerRef, ref);
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const hasFilters = filters != null && filters !== false;

  useEffect(() => {
    if (!hotkey || disabled) {
      return;
    }
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (event.key !== hotkey || isEditableElement(event.target)) {
        return;
      }
      event.preventDefault();
      innerRef.current?.focus();
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => {
      window.removeEventListener("keydown", handleGlobalKey);
    };
  }, [hotkey, disabled]);

  const setVal = (next: string) => {
    if (value === undefined) {
      setInternal(next);
    }
    onValueChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }
    if (event.key === "Escape") {
      if (current.length > 0) {
        event.preventDefault();
        setVal("");
      } else {
        event.currentTarget.blur();
      }
    }
  };

  return (
    <div
      className={cx("rk-slash-filter", wrapperClassName)}
      data-rk-variant={variant}
      data-rk-disabled={disabled ? "true" : undefined}
    >
      <div className="rk-slash-filter-input-wrap">
        <span className="rk-slash-filter-prefix" aria-hidden="true">
          {prefix}
        </span>
        <input
          ref={mergedRef}
          type="search"
          value={current}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Filter")}
          aria-labelledby={ariaLabelledBy}
          className={cx("rk-slash-filter-input", className)}
          onChange={(e) => {
            const next = e.currentTarget.value;
            if (value === undefined) {
              setInternal(next);
            }
            onChange?.(e);
            onValueChange?.(next);
          }}
          onKeyDown={handleKeyDown}
          {...rest}
        />
        {current.length > 0 && !disabled ? (
          <button
            type="button"
            className="rk-input-clear"
            aria-label={clearLabel}
            onClick={() => {
              setVal("");
              innerRef.current?.focus();
            }}
          >
            <svg
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M3 3l6 6M9 3 3 9" />
            </svg>
          </button>
        ) : null}
      </div>
      {hasFilters ? <div className="rk-slash-filter-slot">{filters}</div> : null}
    </div>
  );
}
