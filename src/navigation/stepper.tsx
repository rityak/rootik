import type { OlHTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../lib/cx";

export interface StepperItem {
  readonly id: string;
  readonly label: ReactNode;
  readonly description?: ReactNode;
  readonly disabled?: boolean;
  readonly status?: "complete" | "error" | "pending";
}
export interface StepperProps extends Omit<OlHTMLAttributes<HTMLOListElement>, "children" | "onChange"> {
  readonly ref?: Ref<HTMLOListElement>;
  readonly steps: readonly StepperItem[];
  readonly activeStep: number;
  readonly onStepChange?: (index: number) => void;
  readonly orientation?: "horizontal" | "vertical";
  readonly label?: string;
  readonly completedLabel?: string;
  readonly currentLabel?: string;
  readonly pendingLabel?: string;
  readonly errorLabel?: string;
}
export function Stepper({
  ref,
  steps,
  activeStep,
  onStepChange,
  orientation = "horizontal",
  label = "Steps",
  completedLabel = "Completed",
  currentLabel = "Current",
  pendingLabel = "Not started",
  errorLabel = "Error",
  className,
  ...rest
}: StepperProps) {
  return (
    <div className="rk-stepper-wrap">
      <ol
        ref={ref}
        aria-label={label}
        className={cx("rk-stepper", className)}
        data-rk-orientation={orientation}
        {...rest}
      >
        {steps.map((step, index) => {
          const current = index === activeStep;
          const status = step.status ?? (index < activeStep ? "complete" : "pending");
          const stateLabel = current
            ? currentLabel
            : status === "complete"
              ? completedLabel
              : status === "error"
                ? errorLabel
                : pendingLabel;
          const content = (
            <>
              <span className="rk-step-marker" aria-hidden="true">
                {status === "complete" ? "✓" : status === "error" ? "!" : index + 1}
              </span>
              <span className="rk-control-copy">
                <span className="rk-control-label">{step.label}</span>
                {step.description ? <span className="rk-control-desc">{step.description}</span> : null}
                <span className="rk-sr-only">{stateLabel}</span>
              </span>
            </>
          );
          return (
            <li key={step.id} data-rk-state={current ? "current" : status}>
              {onStepChange ? (
                <button
                  type="button"
                  className="rk-step-body"
                  disabled={step.disabled}
                  aria-current={current ? "step" : undefined}
                  onClick={() => onStepChange(index)}
                >
                  {content}
                </button>
              ) : (
                <div className="rk-step-body" aria-current={current ? "step" : undefined}>
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
