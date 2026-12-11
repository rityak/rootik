import { type KeyboardEvent, type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";
import { useControllableState } from "../lib/controllable";
import { cx } from "../lib/cx";
import { useFloating } from "../lib/floating";
import { useMergedRefs } from "../lib/merge-refs";
import { useDismissableLayer } from "../overlays/dismissable-layer";
import { Portal } from "../overlays/portal";
import { Input, type InputProps } from "./form";
import { idRefs, useFormReset, useNativeDisabled } from "./form-control";

export interface SelectionOption<T extends string = string> {
  readonly value: T;
  /** Plain text for searching, the selected value and the accessible option name. */
  readonly label: string;
  readonly description?: ReactNode;
  readonly icon?: ReactNode;
  readonly disabled?: boolean;
}

export interface PickerProps<T extends string>
  extends Omit<InputProps, "value" | "defaultValue" | "type" | "start" | "end" | "onClear" | "clearable"> {
  readonly options: readonly SelectionOption<T>[];
  readonly open?: boolean;
  readonly defaultOpen?: boolean;
  readonly onOpenChange?: (open: boolean) => void;
  readonly query?: string;
  readonly onQueryChange?: (query: string) => void;
  /** false for an already filtered, application-owned list. */
  readonly filter?: false | ((option: SelectionOption<T>, query: string) => boolean);
  readonly loading?: boolean;
  readonly error?: ReactNode;
  readonly emptyText?: ReactNode;
  readonly loadingText?: ReactNode;
  readonly resultsLabel?: (count: number) => string;
  readonly optionsLabel?: string;
  readonly selectedValuesLabel?: string;
  readonly requiredMessage?: string;
  readonly toggleLabel?: string;
  readonly clearable?: boolean;
  /** Fallback when a selected ID is temporarily absent from options. */
  readonly getValueLabel?: (value: T) => string;
  /** Static presentation only; option focus and interaction belong to the picker. */
  readonly renderOption?: (option: SelectionOption<T>) => ReactNode;
}

interface InternalPickerProps<T extends string> extends PickerProps<T> {
  readonly multiple: boolean;
  readonly values?: readonly T[];
  readonly defaultValues: readonly T[];
  readonly onValuesChange?: (values: T[]) => void;
  readonly removeLabel?: (label: string) => string;
}

const contains = <T extends string>(option: SelectionOption<T>, query: string) =>
  option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
const resultText = (count: number) => `${count} options available`;
const removalText = (label: string) => `Remove ${label}`;

/** Private editable listbox foundation. It deliberately keeps focus in the native input. */
export function Picker<T extends string>({
  ref,
  options,
  multiple,
  values,
  defaultValues,
  onValuesChange,
  open,
  defaultOpen = false,
  onOpenChange,
  query,
  onQueryChange,
  filter = contains,
  loading = false,
  error,
  emptyText = "No matching options",
  loadingText = "Loading…",
  resultsLabel = resultText,
  optionsLabel = "Options",
  selectedValuesLabel = "Selected values",
  requiredMessage = "Select an option",
  toggleLabel = "Toggle options",
  clearable = true,
  clearLabel = "Clear selection",
  getValueLabel,
  renderOption,
  removeLabel = removalText,
  disabled = false,
  readOnly = false,
  required = false,
  name,
  form,
  id,
  wrapperClassName,
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
  onCompositionStart,
  onCompositionEnd,
  "aria-describedby": describedBy,
  "aria-required": ariaRequired,
  ...rest
}: InternalPickerProps<T>) {
  const selected = useControllableState<readonly T[]>(values, defaultValues, (next) =>
    onValuesChange?.([...new Set(next)]),
  );
  const expanded = useControllableState(open, defaultOpen, onOpenChange);
  const search = useControllableState(query, "", onQueryChange);
  const autoId = useId();
  const inputId = id ?? `${autoId}-input`;
  const listId = `${autoId}-list`;
  const messageId = `${autoId}-status`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const inputRef = useMergedRefs(setInput, ref);
  const [popup, setPopup] = useState<HTMLDivElement | null>(null);
  const inactive = useNativeDisabled(input, disabled) || readOnly;
  const isOpen = expanded.current && !inactive;
  const composing = useRef(false);
  const restoringFocus = useRef(false);
  const [active, setActive] = useState<T | null>(null);
  const uniqueOptions = useMemo(() => {
    const seen = new Set<T>();
    return options.filter((option) => {
      if (seen.has(option.value)) return false;
      seen.add(option.value);
      return true;
    });
  }, [options]);
  const shown = useMemo(
    () => uniqueOptions.filter((option) => filter === false || filter(option, search.current)),
    [uniqueOptions, filter, search.current],
  );
  const enabled = shown.filter((option) => !option.disabled);
  const hasError = error != null && error !== false;
  const hasList = isOpen && popup !== null && !loading && !hasError && shown.length > 0;
  const activeOption =
    hasList && active !== null
      ? (enabled.find((option) => option.value === active) ?? enabled[0])
      : undefined;
  const activeIndex = activeOption ? shown.indexOf(activeOption) : -1;
  const activeId = activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined;
  const labelOf = (value: T) =>
    uniqueOptions.find((option) => option.value === value)?.label ?? getValueLabel?.(value) ?? value;
  const selectedValues = [...new Set(selected.current)];
  const text =
    multiple || isOpen ? search.current : selectedValues[0] === undefined ? "" : labelOf(selectedValues[0]);
  const message = loading ? loadingText : hasError ? error : shown.length === 0 ? emptyText : undefined;
  const messageVisible = loading || hasError || shown.length === 0;
  const position = useFloating({ open: isOpen, anchorRef: rootRef, floatingElement: popup });
  const [anchorWidth, setAnchorWidth] = useState(0);

  const close = (restoreFocus = false) => {
    expanded.set(false);
    search.set("");
    setActive(null);
    if (restoreFocus) {
      restoringFocus.current = true;
      input?.focus({ preventScroll: true });
      restoringFocus.current = false;
    }
  };
  const latestClose = useRef(close);
  latestClose.current = close;
  useDismissableLayer({
    element: popup,
    anchorRef: rootRef,
    open: isOpen,
    onEscape: () => {
      if (!composing.current) close(true);
    },
    onPointerOutside: () => close(),
  });

  useEffect(() => {
    if (inactive) latestClose.current();
  }, [inactive]);

  useEffect(() => {
    if (!isOpen || !rootRef.current) return;
    const node = rootRef.current;
    const measure = () => setAnchorWidth(node.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && activeId && popup && shown.length > 0) {
      popup.ownerDocument.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
    }
  }, [isOpen, activeId, popup, shown]);

  const hasValue = selectedValues.some(
    (value) => !uniqueOptions.find((option) => option.value === value)?.disabled,
  );
  useEffect(() => {
    input?.setCustomValidity(required && !hasValue ? requiredMessage : "");
  }, [input, required, requiredMessage, hasValue]);

  useFormReset(input, () => {
    const next = selected.reset();
    const nextOpen = expanded.reset(false);
    const nextQuery = search.reset("");
    setActive(null);
    if (input) input.value = multiple || nextOpen ? nextQuery : next[0] === undefined ? "" : labelOf(next[0]);
  });

  const choose = (option: SelectionOption<T>) => {
    if (inactive || input?.matches(":disabled") || option.disabled) return;
    if (multiple) {
      selected.set(
        selectedValues.includes(option.value)
          ? selectedValues.filter((value) => value !== option.value)
          : [...selectedValues, option.value],
      );
      search.set("");
      input?.focus({ preventScroll: true });
    } else {
      selected.set([option.value]);
      close(true);
    }
  };
  const remove = (value: T) => {
    if (
      inactive ||
      input?.matches(":disabled") ||
      uniqueOptions.find((option) => option.value === value)?.disabled
    )
      return;
    selected.set(selectedValues.filter((entry) => entry !== value));
    input?.focus({ preventScroll: true });
  };
  const tokenButtons = () =>
    Array.from(
      rootRef.current?.querySelectorAll<HTMLButtonElement>(".rk-picker-remove:not(:disabled)") ?? [],
    );
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || inactive || composing.current || event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        expanded.set(true);
        setActive(event.key === "ArrowDown" ? (enabled[0]?.value ?? null) : (enabled.at(-1)?.value ?? null));
      } else {
        const index = activeOption ? enabled.indexOf(activeOption) : -1;
        const next =
          index < 0
            ? event.key === "ArrowDown"
              ? 0
              : enabled.length - 1
            : (index + (event.key === "ArrowDown" ? 1 : -1) + enabled.length) % enabled.length;
        setActive(enabled[next]?.value ?? null);
      }
    } else if (event.key === "Enter" && isOpen && (activeOption || (search.current && enabled[0]))) {
      event.preventDefault();
      const option = activeOption ?? enabled[0];
      if (option) choose(option);
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      close(true);
    } else if (multiple && !search.current && (event.key === "Backspace" || event.key === "ArrowLeft")) {
      const last = tokenButtons().at(-1);
      if (last) {
        event.preventDefault();
        last.focus();
      }
    }
  };
  return (
    <div ref={rootRef} className="rk-picker" data-rk-multiple={multiple || undefined}>
      {multiple && selectedValues.length ? (
        <ul className="rk-picker-values" aria-label={selectedValuesLabel}>
          {selectedValues.map((value) => (
            <li key={value} className="rk-picker-token">
              <span>{labelOf(value)}</span>
              <button
                type="button"
                className="rk-picker-remove rk-input-clear"
                aria-label={removeLabel(labelOf(value))}
                disabled={inactive || uniqueOptions.find((option) => option.value === value)?.disabled}
                onClick={() => remove(value)}
                onKeyDown={(event) => {
                  if (event.key === "Backspace" || event.key === "Delete") {
                    event.preventDefault();
                    remove(value);
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    close(true);
                  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                    event.preventDefault();
                    const buttons = tokenButtons();
                    const index = buttons.indexOf(event.currentTarget) + (event.key === "ArrowLeft" ? -1 : 1);
                    (buttons[index] ?? input)?.focus();
                  }
                }}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <Input
        {...rest}
        ref={inputRef}
        id={inputId}
        type="text"
        role="combobox"
        autoComplete={rest.autoComplete ?? "off"}
        form={form}
        disabled={disabled}
        readOnly={readOnly}
        value={text}
        wrapperClassName={cx("rk-picker-input", wrapperClassName)}
        aria-autocomplete="list"
        aria-expanded={hasList}
        aria-controls={hasList ? listId : undefined}
        aria-activedescendant={activeId}
        aria-required={ariaRequired ?? (required || undefined)}
        aria-busy={loading || undefined}
        aria-describedby={idRefs(describedBy, isOpen && popup && messageVisible ? messageId : undefined)}
        onChange={(event) => {
          search.set(event.currentTarget.value);
          expanded.set(true);
          setActive(null);
          onChange?.(event);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (!event.defaultPrevented && !inactive && !restoringFocus.current) expanded.set(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          const next = event.relatedTarget as Node | null;
          if (!rootRef.current?.contains(next) && !popup?.contains(next)) close();
        }}
        onKeyDown={handleKeyDown}
        onCompositionStart={(event) => {
          composing.current = true;
          onCompositionStart?.(event);
        }}
        onCompositionEnd={(event) => {
          composing.current = false;
          onCompositionEnd?.(event);
        }}
        end={
          <>
            {clearable &&
            selectedValues.some(
              (value) => !uniqueOptions.find((option) => option.value === value)?.disabled,
            ) ? (
              <button
                type="button"
                className="rk-input-clear"
                aria-label={clearLabel}
                disabled={inactive}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => {
                  selected.set(
                    selectedValues.filter(
                      (value) => uniqueOptions.find((option) => option.value === value)?.disabled,
                    ),
                  );
                  search.set("");
                  input?.focus({ preventScroll: true });
                }}
              >
                ×
              </button>
            ) : null}
            <button
              type="button"
              className="rk-input-clear"
              aria-label={toggleLabel}
              disabled={inactive}
              tabIndex={-1}
              aria-expanded={hasList}
              aria-controls={hasList ? listId : undefined}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => {
                if (isOpen) close();
                else {
                  input?.focus({ preventScroll: true });
                  expanded.set(true);
                }
              }}
            >
              ⌄
            </button>
          </>
        }
      />
      {name
        ? selectedValues.map((value) => (
            <input
              key={value}
              type="hidden"
              name={name}
              form={form}
              value={value}
              disabled={disabled || uniqueOptions.find((option) => option.value === value)?.disabled}
            />
          ))
        : null}
      {isOpen ? (
        <Portal>
          <div
            ref={setPopup}
            className="rk-selection-popover"
            data-rk-ready={position.ready || undefined}
            style={{ top: position.top, left: position.left, width: anchorWidth || undefined }}
          >
            {hasList ? (
              <div
                id={listId}
                role="listbox"
                aria-label={optionsLabel}
                aria-multiselectable={multiple || undefined}
              >
                {shown.map((option, index) => (
                  <div
                    key={option.value}
                    id={`${listId}-${index}`}
                    role="option"
                    tabIndex={-1}
                    aria-label={option.label}
                    aria-selected={selectedValues.includes(option.value)}
                    aria-disabled={option.disabled || undefined}
                    className="rk-selection-option"
                    data-rk-active={activeOption === option || undefined}
                    onPointerMove={() => {
                      if (!option.disabled) setActive(option.value);
                    }}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => choose(option)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        choose(option);
                      }
                    }}
                  >
                    <span className="rk-selection-mark" aria-hidden="true">
                      {selectedValues.includes(option.value) ? "✓" : ""}
                    </span>
                    {option.icon ? (
                      <span className="rk-selection-icon" aria-hidden="true">
                        {option.icon}
                      </span>
                    ) : null}
                    <span className="rk-control-copy">
                      {renderOption ? (
                        renderOption(option)
                      ) : (
                        <span className="rk-control-label">{option.label}</span>
                      )}
                      {option.description ? (
                        <span className="rk-control-desc">{option.description}</span>
                      ) : null}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
            <div
              id={messageId}
              role="status"
              className={messageVisible ? "rk-selection-message" : "rk-sr-only"}
            >
              {messageVisible ? message : resultsLabel(shown.length)}
            </div>
          </div>
        </Portal>
      ) : null}
    </div>
  );
}
