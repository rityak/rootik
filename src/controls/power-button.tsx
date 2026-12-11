import { cx } from "../lib/cx";
import { Button, type ButtonProps } from "./button";
export type PowerState = "off" | "on" | "pending" | "error";
export interface PowerButtonProps extends Omit<ButtonProps, "active" | "loading" | "leadingIcon"> {
  readonly state?: PowerState;
  readonly labels?: Partial<Readonly<Record<PowerState, string>>>;
}
const defaults = { off: "Connect", on: "Connected", pending: "Connecting", error: "Retry connection" };
export function PowerButton({ state = "off", labels, className, children, ...rest }: PowerButtonProps) {
  return (
    <Button
      tone={state === "error" ? "danger" : "accent"}
      {...rest}
      active={state === "on"}
      loading={state === "pending"}
      className={cx("rk-power-button", className)}
      data-rk-state={state}
      leadingIcon={
        <svg
          className="rk-power-glyph"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M12 2v10M6.5 5a8.5 8.5 0 1 0 11 0" />
        </svg>
      }
    >
      {children ?? labels?.[state] ?? defaults[state]}
    </Button>
  );
}
