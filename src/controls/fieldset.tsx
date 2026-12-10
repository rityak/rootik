import { type FieldsetHTMLAttributes, type ReactNode, type Ref, useId } from "react";
import { cx } from "../lib/cx";
import { idRefs } from "./form-control";

export interface FieldsetProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  readonly ref?: Ref<HTMLFieldSetElement>;
  readonly legend?: ReactNode;
  readonly description?: ReactNode;
  readonly error?: ReactNode;
}

export function Fieldset({
  ref,
  legend,
  description,
  error,
  children,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...rest
}: FieldsetProps) {
  const id = useId();
  const hasError = error != null && error !== false;
  const hasDescription = description != null && description !== false;
  const messageId = hasError ? `${id}-error` : hasDescription ? `${id}-description` : undefined;
  return (
    <fieldset
      ref={ref}
      className={cx("rk-fieldset", className)}
      aria-describedby={idRefs(describedBy, messageId)}
      aria-invalid={invalid ?? (hasError || undefined)}
      {...rest}
    >
      {legend != null && legend !== false ? <legend className="rk-fieldset-legend">{legend}</legend> : null}
      {hasError ? (
        <div id={messageId} className="rk-field-error" role="alert">
          {error}
        </div>
      ) : hasDescription ? (
        <div id={messageId} className="rk-field-desc">
          {description}
        </div>
      ) : null}
      <div className="rk-fieldset-body">{children}</div>
    </fieldset>
  );
}
