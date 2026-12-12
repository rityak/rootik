import {
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useId,
  useRef,
} from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { useRootikTheme } from "../theme/rootik-provider";
import type { SelectPopupMode } from "../theme/types";
import { Label } from "../typography/text";
import { idRefs } from "./form-control";
import { CustomSelect } from "./select-custom";

export interface FieldControlProps {
  readonly id: string;
  readonly "aria-labelledby"?: string;
  readonly "aria-describedby"?: string;
  readonly "aria-invalid"?: true;
  readonly required?: boolean;
}

export interface FieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly label?: ReactNode;
  readonly htmlFor?: string;
  readonly required?: boolean;
  readonly description?: ReactNode;
  readonly error?: ReactNode;
  /** Optional right-side slot on the label line (e.g. current value badge or hint) */
  readonly meta?: ReactNode;
  /** Explicit binding for one labelable control; ordinary children retain manual wiring. */
  readonly children?: ReactNode | ((props: FieldControlProps) => ReactNode);
  /** Additional description IDs to include in render-prop bindings. */
  readonly controlDescribedBy?: string;
}

export function Field({
  ref,
  label,
  htmlFor,
  required = false,
  description,
  error,
  meta,
  children,
  controlDescribedBy,
  className,
  ...rest
}: FieldProps) {
  const autoId = useId();
  const controlId = htmlFor ?? `${autoId}-control`;
  const labelId = `${autoId}-label`;
  const messageId = `${autoId}-message`;
  const bound = typeof children === "function";
  const hasLabel = label != null && label !== false;
  const hasMeta = meta != null && meta !== false;
  const hasDesc = description != null && description !== false;
  const hasError = error != null && error !== false;

  return (
    <div
      ref={ref}
      className={cx("rk-field", className)}
      data-rk-invalid={hasError ? "true" : undefined}
      {...rest}
    >
      {hasLabel || hasMeta ? (
        <div className="rk-field-head">
          {hasLabel ? (
            htmlFor || bound ? (
              <Label id={labelId} htmlFor={controlId} required={required}>
                {label}
              </Label>
            ) : (
              <Label required={required}>{label}</Label>
            )
          ) : (
            <span />
          )}
          {hasMeta ? <span className="rk-field-meta">{meta}</span> : null}
        </div>
      ) : null}
      {bound
        ? children({
            id: controlId,
            "aria-labelledby": hasLabel ? labelId : undefined,
            "aria-describedby": idRefs(controlDescribedBy, hasError || hasDesc ? messageId : undefined),
            "aria-invalid": hasError || undefined,
            required: required || undefined,
          })
        : children}
      {hasError ? (
        <div id={messageId} className="rk-field-error" role="alert">
          {error}
        </div>
      ) : hasDesc ? (
        <div id={messageId} className="rk-field-desc">
          {description}
        </div>
      ) : null}
    </div>
  );
}

export type ControlVariant = "bordered" | "soft";
export type SelectVariant = "bordered" | "soft" | "ghost";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  readonly ref?: Ref<HTMLInputElement>;
  readonly variant?: ControlVariant;
  readonly size?: "sm" | "md";
  readonly mono?: boolean;
  readonly invalid?: boolean;
  readonly start?: ReactNode;
  readonly end?: ReactNode;
  /** Shows a compact clear button when controlled `value` is non-empty and `onClear` is provided */
  readonly clearable?: boolean;
  readonly onClear?: () => void;
  readonly clearLabel?: string;
  readonly wrapperClassName?: string;
}

export function Input({
  ref,
  variant = "bordered",
  size = "sm",
  mono = false,
  invalid = false,
  start,
  end,
  clearable = false,
  onClear,
  clearLabel = "Clear",
  disabled = false,
  value,
  className,
  wrapperClassName,
  "aria-invalid": ariaInvalid,
  ...rest
}: InputProps) {
  const innerRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(innerRef, ref);
  const hasStart = start != null && start !== false;
  const hasEnd = end != null && end !== false;
  const showClear =
    clearable && Boolean(onClear) && !disabled && value !== undefined && String(value).length > 0;

  return (
    <div
      className={cx("rk-input-shell", wrapperClassName)}
      data-rk-variant={variant === "bordered" ? undefined : variant}
      data-rk-size={size === "sm" ? undefined : size}
      data-rk-mono={mono ? "true" : undefined}
      data-rk-invalid={invalid ? "true" : undefined}
      data-rk-disabled={disabled ? "true" : undefined}
    >
      {hasStart ? <span className="rk-input-slot">{start}</span> : null}
      <input
        ref={mergedRef}
        disabled={disabled}
        value={value}
        aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
        className={cx("rk-input", className)}
        {...rest}
      />
      {showClear ? (
        <button
          type="button"
          className="rk-input-clear"
          aria-label={clearLabel}
          onClick={() => {
            onClear?.();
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
      {hasEnd ? <span className="rk-input-slot">{end}</span> : null}
    </div>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly ref?: Ref<HTMLTextAreaElement>;
  readonly mono?: boolean;
  readonly invalid?: boolean;
  readonly resize?: "vertical" | "none" | "both";
}

export function Textarea({
  ref,
  mono = false,
  invalid = false,
  resize = "vertical",
  className,
  "aria-invalid": ariaInvalid,
  ...rest
}: TextareaProps) {
  return (
    <textarea
      ref={ref}
      aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
      className={cx("rk-textarea", className)}
      data-rk-mono={mono ? "true" : undefined}
      data-rk-invalid={invalid ? "true" : undefined}
      data-rk-resize={resize === "vertical" ? undefined : resize}
      {...rest}
    />
  );
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  readonly ref?: Ref<HTMLSelectElement>;
  /** "bordered": standard input frame; "soft": borderless soft pill/chip trigger; "ghost": quiet inline trigger */
  readonly variant?: SelectVariant;
  /** Popup implementation: "native" OS `<select>` or "custom" themed Rootik Popover (defaults to provider `selectPopup`) */
  readonly popup?: SelectPopupMode;
  /** Size to the selected option instead of stretching to 100% width */
  readonly fitContent?: boolean;
  readonly size?: "sm" | "md";
  readonly mono?: boolean;
  readonly invalid?: boolean;
  readonly wrapperClassName?: string;
}

export function Select({
  ref,
  variant = "bordered",
  popup,
  fitContent = false,
  size = "sm",
  mono = false,
  invalid = false,
  disabled = false,
  className,
  wrapperClassName,
  children,
  "aria-invalid": ariaInvalid,
  ...rest
}: SelectProps) {
  const { selectPopup } = useRootikTheme();
  const effectivePopup = popup ?? selectPopup;
  if (effectivePopup === "custom") {
    return (
      <CustomSelect
        variant={variant}
        fitContent={fitContent}
        size={size}
        mono={mono}
        invalid={invalid}
        disabled={disabled}
        className={className}
        wrapperClassName={wrapperClassName}
        aria-invalid={ariaInvalid}
        {...rest}
      >
        {children}
      </CustomSelect>
    );
  }
  return (
    <div
      className={cx("rk-select-shell", wrapperClassName)}
      data-rk-variant={variant === "bordered" ? undefined : variant}
      data-rk-fit={fitContent ? "true" : undefined}
      data-rk-size={size === "sm" ? undefined : size}
      data-rk-mono={mono ? "true" : undefined}
      data-rk-invalid={invalid ? "true" : undefined}
      data-rk-disabled={disabled ? "true" : undefined}
    >
      <select
        ref={ref}
        disabled={disabled}
        aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
        className={cx("rk-select", className)}
        {...rest}
      >
        {children}
      </select>
      <span className="rk-select-chevron" aria-hidden="true">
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
    </div>
  );
}
