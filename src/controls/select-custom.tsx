import {
  type ChangeEvent,
  Children,
  type FocusEventHandler,
  Fragment,
  isValidElement,
  type KeyboardEvent,
  type OptgroupHTMLAttributes,
  type OptionHTMLAttributes,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cx } from "../lib/cx";
import { MenuList } from "../overlays/menu-list";
import { Popover } from "../overlays/popover";
import type { SelectProps } from "./form";

interface ParsedOption {
  readonly kind: "option";
  readonly key: string;
  readonly value: string;
  readonly label: ReactNode;
  readonly text: string;
  readonly disabled: boolean;
}

interface ParsedGroup {
  readonly kind: "group";
  readonly key: string;
  readonly label: string;
  readonly options: readonly ParsedOption[];
}

type ParsedItem = ParsedOption | ParsedGroup;

function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children);
  return "";
}

function parseChildren(
  children: ReactNode,
  groupDisabled = false,
  seen = new Map<string, number>(),
): ParsedItem[] {
  const uniqueKey = (prefix: string, raw: string) => {
    const base = `${prefix}:${raw}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}#${count}`;
  };
  const out: ParsedItem[] = [];
  for (const child of Children.toArray(children)) {
    if (!isValidElement(child)) continue;
    if (child.type === Fragment) {
      const props = child.props as { children?: ReactNode };
      out.push(...parseChildren(props.children, groupDisabled, seen));
      continue;
    }
    if (child.type === "option") {
      const props = child.props as OptionHTMLAttributes<HTMLOptionElement>;
      const text = props.label ?? nodeText(props.children);
      const rawValue = props.value !== undefined ? String(props.value) : text;
      out.push({
        kind: "option",
        key: uniqueKey("opt", rawValue),
        value: rawValue,
        label: props.children ?? text,
        text,
        disabled: Boolean(groupDisabled || props.disabled),
      });
      continue;
    }
    if (child.type === "optgroup") {
      const props = child.props as OptgroupHTMLAttributes<HTMLOptGroupElement>;
      const nested = parseChildren(props.children, Boolean(groupDisabled || props.disabled), seen).filter(
        (item): item is ParsedOption => item.kind === "option",
      );
      const groupLabel = props.label ?? "";
      out.push({
        kind: "group",
        key: uniqueKey("grp", groupLabel),
        label: groupLabel,
        options: nested,
      });
    }
  }
  return out;
}

function flattenOptions(items: readonly ParsedItem[]): ParsedOption[] {
  const out: ParsedOption[] = [];
  for (const item of items) {
    if (item.kind === "option") out.push(item);
    else out.push(...item.options);
  }
  return out;
}

function valueToString(value: SelectProps["value"] | SelectProps["defaultValue"]): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (Array.isArray(value)) return value[0] !== undefined ? String(value[0]) : "";
  return String(value);
}

/**
 * Custom-popup `<Select>` renderer backed by Rootik's themed `Popover` + `MenuList`.
 * Keeps the exact `.rk-select-shell` trigger appearance while replacing unstyled OS/GTK
 * `<select>` popups on desktop webviews (WebKitGTK, WebView2, WKWebView) (#88).
 */
export function CustomSelect({
  variant = "bordered",
  fitContent = false,
  size = "sm",
  mono = false,
  invalid = false,
  disabled = false,
  className,
  wrapperClassName,
  children,
  value,
  defaultValue,
  onChange,
  onBlur,
  onFocus,
  onKeyDown,
  id,
  name,
  title,
  autoFocus,
  tabIndex,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: Omit<SelectProps, "ref" | "popup">) {
  const autoId = useId();
  const popupId = `${id ?? autoId}-popup`;
  const menuId = `${popupId}-list`;

  const items = useMemo(() => parseChildren(children), [children]);
  const options = useMemo(() => flattenOptions(items), [items]);

  const controlled = value !== undefined;
  const [internal, setInternal] = useState<string>(() => {
    const initial = valueToString(defaultValue);
    if (initial !== undefined) return initial;
    return options.find((opt) => !opt.disabled)?.value ?? options[0]?.value ?? "";
  });

  const currentValue = controlled ? (valueToString(value) ?? "") : internal;
  const selectedOption = options.find((opt) => opt.value === currentValue) ?? options[0];

  const [open, setOpen] = useState(false);
  const [keyboardEntry, setKeyboardEntry] = useState<"first" | "last" | null>(null);
  const selectedItemRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const raf = window.requestAnimationFrame(() => {
      const target = selectedItemRef.current;
      if (!target) return;
      target.scrollIntoView({ block: "nearest" });
      if (keyboardEntry === null) {
        target.focus({ preventScroll: true });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open, keyboardEntry]);

  const commit = (nextValue: string, close: () => void) => {
    if (!controlled) {
      setInternal(nextValue);
    }
    if (nextValue !== currentValue && onChange) {
      const target = { value: nextValue, name: name ?? "" };
      const synthetic = {
        target,
        currentTarget: target,
        type: "change",
        bubbles: true,
        cancelable: false,
        defaultPrevented: false,
        preventDefault() {},
        stopPropagation() {},
      } as unknown as ChangeEvent<HTMLSelectElement>;
      onChange(synthetic);
    }
    close();
  };

  return (
    <Popover
      id={popupId}
      open={open}
      onOpenChange={(next) => {
        if (!disabled) setOpen(next);
      }}
      side="bottom"
      align="start"
      offset={4}
      matchTriggerWidth={!fitContent}
      hasPopup="menu"
      className="rk-menu-popover rk-select-popover"
      trigger={(triggerProps) => (
        <div
          className={cx("rk-select-shell", wrapperClassName)}
          data-rk-variant={variant === "bordered" ? undefined : variant}
          data-rk-fit={fitContent ? "true" : undefined}
          data-rk-size={size === "sm" ? undefined : size}
          data-rk-mono={mono ? "true" : undefined}
          data-rk-invalid={invalid ? "true" : undefined}
          data-rk-disabled={disabled ? "true" : undefined}
          data-rk-open={open ? "true" : undefined}
        >
          <button
            ref={triggerProps.ref}
            type="button"
            id={id}
            disabled={disabled}
            title={title}
            // biome-ignore lint/a11y/noAutofocus: preserves caller autoFocus prop from HTMLSelectElement
            autoFocus={autoFocus}
            tabIndex={tabIndex}
            style={style}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
            aria-haspopup="listbox"
            aria-expanded={triggerProps["aria-expanded"]}
            aria-controls={triggerProps["aria-controls"] ? menuId : undefined}
            className={cx("rk-select rk-select-trigger", className)}
            onClick={() => {
              if (disabled) return;
              setKeyboardEntry(null);
              triggerProps.onClick();
            }}
            onFocus={onFocus as unknown as FocusEventHandler<HTMLButtonElement>}
            onBlur={onBlur as unknown as FocusEventHandler<HTMLButtonElement>}
            onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
              onKeyDown?.(event as unknown as KeyboardEvent<HTMLSelectElement>);
              if (event.defaultPrevented || event.nativeEvent.isComposing || disabled) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                setKeyboardEntry(event.key === "ArrowUp" ? "last" : "first");
                setOpen(true);
              }
            }}
          >
            <span className="rk-select-value">{selectedOption?.label ?? currentValue}</span>
          </button>
          <span className="rk-select-chevron" data-rk-open={open ? "true" : undefined} aria-hidden="true">
            <svg
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 4.5 6 7.5 9 4.5" />
            </svg>
          </span>
          {name ? <input type="hidden" name={name} value={currentValue} disabled={disabled} /> : null}
        </div>
      )}
    >
      {({ close }) => (
        <MenuList id={menuId} close={close} initialFocus={keyboardEntry ?? "none"} label={ariaLabel}>
          {items.map((item) => {
            if (item.kind === "group") {
              return (
                <Fragment key={item.key}>
                  {item.label ? (
                    <div role="presentation" className="rk-menu-label">
                      {item.label}
                    </div>
                  ) : null}
                  {item.options.map((opt) => {
                    const selected = opt.value === currentValue;
                    return (
                      <button
                        key={opt.key}
                        ref={selected ? selectedItemRef : undefined}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        tabIndex={-1}
                        disabled={opt.disabled}
                        className="rk-menu-item rk-select-option"
                        data-rk-selected={selected ? "true" : undefined}
                        data-rk-mono={mono ? "true" : undefined}
                        onClick={() => {
                          if (!opt.disabled) commit(opt.value, close);
                        }}
                      >
                        <span className="rk-menu-item-label">{opt.label}</span>
                        {selected ? (
                          <span className="rk-select-option-check" aria-hidden="true">
                            <svg
                              viewBox="0 0 12 12"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M2.5 6.2 5 8.7 9.5 3.5" />
                            </svg>
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </Fragment>
              );
            }
            const selected = item.value === currentValue;
            return (
              <button
                key={item.key}
                ref={selected ? selectedItemRef : undefined}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                tabIndex={-1}
                disabled={item.disabled}
                className="rk-menu-item rk-select-option"
                data-rk-selected={selected ? "true" : undefined}
                data-rk-mono={mono ? "true" : undefined}
                onClick={() => {
                  if (!item.disabled) commit(item.value, close);
                }}
              >
                <span className="rk-menu-item-label">{item.label}</span>
                {selected ? (
                  <span className="rk-select-option-check" aria-hidden="true">
                    <svg
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M2.5 6.2 5 8.7 9.5 3.5" />
                    </svg>
                  </span>
                ) : null}
              </button>
            );
          })}
        </MenuList>
      )}
    </Popover>
  );
}
