import {
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { useFormReset } from "./form-control";

export type CheckboxVariant = "box" | "bracket";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "onChange"> {
  readonly ref?: Ref<HTMLInputElement>;
  /** `box` renders a 1px geometric checkbox; `bracket` renders terminal monospace `[x]` / `[ ]` / `[-]` */
  readonly variant?: CheckboxVariant;
  readonly size?: "sm" | "md";
  readonly checked?: boolean;
  readonly defaultChecked?: boolean;
  readonly indeterminate?: boolean;
  readonly onCheckedChange?: (checked: boolean) => void;
  readonly onChange?: InputHTMLAttributes<HTMLInputElement>["onChange"];
  readonly label?: ReactNode;
  readonly description?: ReactNode;
}

export function Checkbox({
  ref,
  id,
  variant = "box",
  size = "sm",
  checked,
  defaultChecked = false,
  indeterminate = false,
  onCheckedChange,
  onChange,
  label,
  description,
  disabled = false,
  className,
  style,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const descId = `${inputId}-desc`;
  const innerRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState<HTMLInputElement | null>(null);
  const mergedRef = useMergedRefs(innerRef, setInput, ref);
  const [internal, setInternal] = useState(defaultChecked);
  const isChecked = checked !== undefined ? checked : internal;
  useFormReset(input, () => {
    if (checked === undefined) setInternal(defaultChecked);
    if (input) {
      input.checked = checked ?? defaultChecked;
      input.indeterminate = indeterminate;
    }
  });

  useEffect(() => {
    if (innerRef.current) {
      innerRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const hasLabel = label != null && label !== false;
  const hasDesc = description != null && description !== false;
  const state = indeterminate ? "indeterminate" : isChecked ? "checked" : "unchecked";
  const describedBy = [hasDesc ? descId : undefined, ariaDescribedBy].filter(Boolean).join(" ") || undefined;

  const indicator =
    variant === "bracket" ? (
      <span className="rk-checkbox-bracket" aria-hidden="true">
        <span className="rk-checkbox-mark">{indeterminate ? "-" : isChecked ? "x" : "\u00A0"}</span>
      </span>
    ) : (
      <span className="rk-checkbox-box" aria-hidden="true">
        {indeterminate ? (
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M2.5 6h7" />
          </svg>
        ) : isChecked ? (
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2.3 6.2 4.8 8.7 9.7 3.5" />
          </svg>
        ) : null}
      </span>
    );

  const nativeInput = (
    <input
      ref={mergedRef}
      id={inputId}
      type="checkbox"
      className="rk-checkbox-native"
      checked={checked !== undefined ? checked : undefined}
      defaultChecked={checked === undefined ? defaultChecked : undefined}
      disabled={disabled}
      aria-checked={indeterminate ? "mixed" : undefined}
      aria-describedby={describedBy}
      onChange={(e) => {
        if (checked === undefined) {
          setInternal(e.currentTarget.checked);
        }
        e.currentTarget.indeterminate = indeterminate;
        onChange?.(e);
        onCheckedChange?.(e.currentTarget.checked);
      }}
      {...rest}
    />
  );

  if (!hasDesc) {
    return (
      <label
        htmlFor={inputId}
        className={cx("rk-checkbox", className)}
        style={style}
        data-rk-variant={variant}
        data-rk-size={size === "sm" ? undefined : size}
        data-rk-state={state}
        data-rk-disabled={disabled ? "true" : undefined}
      >
        {nativeInput}
        {indicator}
        {hasLabel ? <span className="rk-control-label">{label}</span> : null}
      </label>
    );
  }

  return (
    <div
      className={cx("rk-control-row", className)}
      style={style}
      data-rk-disabled={disabled ? "true" : undefined}
    >
      <label
        htmlFor={inputId}
        className="rk-checkbox"
        data-rk-variant={variant}
        data-rk-size={size === "sm" ? undefined : size}
        data-rk-state={state}
        data-rk-disabled={disabled ? "true" : undefined}
      >
        {nativeInput}
        {indicator}
      </label>
      <div className="rk-control-copy">
        {hasLabel ? (
          <label htmlFor={inputId} className="rk-control-label">
            {label}
          </label>
        ) : null}
        <span id={descId} className="rk-control-desc">
          {description}
        </span>
      </div>
    </div>
  );
}
