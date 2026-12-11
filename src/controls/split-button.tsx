import { type ReactNode, useEffect, useState } from "react";
import { useMergedRefs } from "../lib/merge-refs";
import { Menu } from "../overlays/menu";
import { Button, type ButtonProps, IconButton } from "./button";
import { ButtonGroup } from "./button-group";
import { useNativeDisabled } from "./form-control";

export interface SplitButtonProps extends ButtonProps {
  readonly menu: ReactNode;
  readonly menuLabel?: string;
  readonly groupLabel?: string;
}
export function SplitButton({
  ref,
  menu,
  menuLabel = "More actions",
  groupLabel,
  disabled = false,
  loading = false,
  size,
  variant = "secondary",
  children,
  ...rest
}: SplitButtonProps) {
  const [button, setButton] = useState<HTMLButtonElement | null>(null);
  const mergedRef = useMergedRefs(setButton, ref);
  const inactive = useNativeDisabled(button, disabled || loading);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (inactive) setOpen(false);
  }, [inactive]);
  return (
    <ButtonGroup aria-label={groupLabel}>
      <Button {...rest} ref={mergedRef} disabled={disabled} loading={loading} size={size} variant={variant}>
        {children}
      </Button>
      <Menu
        open={open && !inactive}
        onOpenChange={setOpen}
        align="end"
        trigger={(props) => (
          <IconButton
            {...props}
            aria-label={menuLabel}
            disabled={inactive}
            size={size}
            variant={variant === "bracket" ? "ghost" : variant}
          >
            <svg
              viewBox="0 0 16 16"
              width="1em"
              height="1em"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </IconButton>
        )}
      >
        {menu}
      </Menu>
    </ButtonGroup>
  );
}
