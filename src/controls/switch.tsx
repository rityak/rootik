import { type ButtonHTMLAttributes, type ReactNode, type Ref, useId, useState } from "react";
import { cx } from "../lib/cx";

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "type"> {
  readonly ref?: Ref<HTMLButtonElement>;
  readonly checked?: boolean;
  readonly defaultChecked?: boolean;
  readonly onCheckedChange?: (checked: boolean) => void;
  readonly size?: "sm" | "md";
  readonly tone?: "accent" | "success";
  /** Override geometry profile: "auto" follows RootikProvider geometry (pill in soft, square in sharp) */
  readonly shape?: "auto" | "pill" | "square";
  readonly label?: ReactNode;
  readonly description?: ReactNode;
  /** Optional form field name (submits `value` when checked, omitted when unchecked) */
  readonly name?: string;
  readonly value?: string;
}

export function Switch({
  ref,
  id,
  checked,
  defaultChecked = false,
  onCheckedChange,
  size = "sm",
  tone = "accent",
  shape = "auto",
  label,
  description,
  name,
  value = "on",
  disabled = false,
  className,
  style,
  onClick,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: SwitchProps) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const labelId = `${controlId}-label`;
  const descId = `${controlId}-desc`;
  const [internal, setInternal] = useState(defaultChecked);
  const isChecked = checked !== undefined ? checked : internal;

  const hasLabel = label != null && label !== false;
  const hasDesc = description != null && description !== false;
  const hasWrapper = hasLabel || hasDesc;
  const describedBy = [hasDesc ? descId : undefined, ariaDescribedBy].filter(Boolean).join(" ") || undefined;

  const toggle = () => {
    if (disabled) {
      return;
    }
    const next = !isChecked;
    if (checked === undefined) {
      setInternal(next);
    }
    onCheckedChange?.(next);
  };

  const control = (
    <button
      ref={ref}
      id={controlId}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy ?? (hasLabel && !ariaLabel ? labelId : undefined)}
      aria-describedby={describedBy}
      disabled={disabled}
      className={cx("rk-switch", !hasWrapper && className)}
      style={!hasWrapper ? style : undefined}
      data-rk-checked={isChecked ? "true" : undefined}
      data-rk-size={size === "sm" ? undefined : size}
      data-rk-tone={tone === "accent" ? undefined : tone}
      data-rk-shape={shape === "auto" ? undefined : shape}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) {
          toggle();
        }
      }}
      {...rest}
    >
      <span className="rk-switch-thumb" aria-hidden="true" />
      {name && isChecked ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
    </button>
  );

  if (!hasWrapper) {
    return control;
  }

  return (
    <div
      className={cx("rk-control-row", className)}
      style={style}
      data-rk-disabled={disabled ? "true" : undefined}
    >
      {control}
      <div className="rk-control-copy">
        {hasLabel ? (
          <label id={labelId} htmlFor={controlId} className="rk-control-label">
            {label}
          </label>
        ) : null}
        {hasDesc ? (
          <span id={descId} className="rk-control-desc">
            {description}
          </span>
        ) : null}
      </div>
    </div>
  );
}
