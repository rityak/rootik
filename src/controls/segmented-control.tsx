import { type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref, useRef, useState } from "react";
import { cx } from "../lib/cx";

export type SegmentedTone = "accent" | "info" | "success" | "warning" | "danger";

export interface SegmentedOption<T extends string = string> {
  readonly value: T;
  readonly label: ReactNode;
  readonly icon?: ReactNode;
  readonly tone?: SegmentedTone;
  readonly disabled?: boolean;
}

export type SegmentedVariant = "soft" | "bordered";

export interface SegmentedControlProps<T extends string = string>
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly options: readonly SegmentedOption<T>[];
  readonly value?: T;
  readonly defaultValue?: T;
  readonly onValueChange?: (value: T) => void;
  /** "soft": borderless recessed track with elevated active pill (default); "bordered": hairline-framed ops control */
  readonly variant?: SegmentedVariant;
  /** Use monospace font for technical codes (default: false — uses UI sans font) */
  readonly mono?: boolean;
  readonly size?: "xs" | "sm" | "md";
  readonly fullWidth?: boolean;
  readonly disabled?: boolean;
}

export function SegmentedControl<T extends string = string>({
  ref,
  options,
  value,
  defaultValue,
  onValueChange,
  variant = "soft",
  mono = false,
  size = "sm",
  fullWidth = false,
  disabled = false,
  className,
  ...rest
}: SegmentedControlProps<T>) {
  const firstEnabled = options.find((opt) => !opt.disabled)?.value;
  const [internal, setInternal] = useState<T | undefined>(defaultValue ?? firstEnabled);
  const current = value !== undefined ? value : internal;
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const select = (next: T) => {
    if (disabled) {
      return;
    }
    if (value === undefined) {
      setInternal(next);
    }
    if (next !== current) {
      onValueChange?.(next);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (disabled) {
      return;
    }
    const enabledIndices = options.map((opt, idx) => (opt.disabled ? -1 : idx)).filter((idx) => idx !== -1);
    if (enabledIndices.length === 0) {
      return;
    }

    const pos = enabledIndices.indexOf(index);
    let targetIndex: number | undefined;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      targetIndex = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      targetIndex = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (event.key === "Home") {
      targetIndex = enabledIndices[0];
    } else if (event.key === "End") {
      targetIndex = enabledIndices[enabledIndices.length - 1];
    }

    if (targetIndex === undefined) {
      return;
    }

    event.preventDefault();
    const targetOption = options[targetIndex];
    if (targetOption) {
      select(targetOption.value);
      itemRefs.current[targetIndex]?.focus();
    }
  };

  const focusableValue = options.some((opt) => !opt.disabled && opt.value === current)
    ? current
    : firstEnabled;

  return (
    <div
      ref={ref}
      role="toolbar"
      className={cx("rk-segmented", className)}
      data-rk-variant={variant === "soft" ? undefined : variant}
      data-rk-mono={mono ? "true" : undefined}
      data-rk-size={size === "sm" ? undefined : size}
      data-rk-full={fullWidth ? "true" : undefined}
      data-rk-disabled={disabled ? "true" : undefined}
      {...rest}
    >
      {options.map((opt, index) => {
        const isChecked = opt.value === current;
        const isDisabled = disabled || Boolean(opt.disabled);
        const hasIcon = opt.icon != null && opt.icon !== false;
        const tabIndex = isDisabled ? -1 : opt.value === focusableValue ? 0 : -1;

        return (
          <button
            key={opt.value}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            type="button"
            aria-pressed={isChecked}
            disabled={isDisabled}
            tabIndex={tabIndex}
            className="rk-segment"
            data-rk-active={isChecked ? "true" : undefined}
            data-rk-tone={opt.tone && opt.tone !== "accent" ? opt.tone : undefined}
            onClick={() => {
              if (!isDisabled) {
                select(opt.value);
              }
            }}
            onKeyDown={(e) => handleKeyDown(e, index)}
          >
            {hasIcon ? opt.icon : null}
            <span className="rk-segment-label">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
