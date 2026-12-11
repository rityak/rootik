import {
  type FocusEventHandler,
  type PointerEventHandler,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useControllableState } from "../lib/controllable";
import { mergeRefs } from "../lib/merge-refs";
import { Popover, type PopoverProps, type PopoverTriggerProps } from "./popover";
export interface HoverCardTriggerProps extends PopoverTriggerProps {
  readonly disabled: boolean;
  readonly onPointerEnter: PointerEventHandler<HTMLButtonElement>;
  readonly onPointerLeave: PointerEventHandler<HTMLButtonElement>;
  readonly onFocus: FocusEventHandler<HTMLButtonElement>;
  readonly onBlur: FocusEventHandler<HTMLButtonElement>;
}
export interface HoverCardProps extends Omit<PopoverProps, "trigger" | "autoFocus"> {
  readonly trigger: (props: HoverCardTriggerProps) => ReactNode;
  readonly disabled?: boolean;
  readonly openDelay?: number;
  readonly closeDelay?: number;
}
export function HoverCard({
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  openDelay = 220,
  closeDelay = 180,
  onPointerEnter,
  onPointerLeave,
  onFocusCapture,
  onBlurCapture,
  ref,
  ...rest
}: HoverCardProps) {
  const state = useControllableState(open, defaultOpen, onOpenChange),
    [pinned, setPinned] = useState(defaultOpen),
    anchor = useRef<HTMLButtonElement>(null),
    card = useRef<HTMLDivElement>(null),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    request = useRef(state.set);
  request.current = state.set;
  const suppressFocus = useRef(false);
  const clear = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  useEffect(() => {
    if (disabled || state.current || pinned) clear();
    return clear;
  }, [disabled, state.current, pinned, clear]);
  const show = (immediate: boolean) => {
    clear();
    if (disabled) return;
    const delay = Number.isFinite(openDelay) ? Math.min(5000, Math.max(0, openDelay)) : 220;
    if (immediate || !delay) request.current(true);
    else timer.current = setTimeout(() => request.current(true), delay);
  };
  const hide = () => {
    clear();
    if (pinned) return;
    timer.current = setTimeout(
      () => {
        const active = anchor.current?.ownerDocument.activeElement;
        if (
          !anchor.current?.contains(active ?? null) &&
          !card.current?.contains(active ?? null) &&
          !anchor.current?.matches(":hover") &&
          !card.current?.matches(":hover")
        )
          request.current(false);
      },
      Number.isFinite(closeDelay) ? Math.min(5000, Math.max(0, closeDelay)) : 180,
    );
  };
  return (
    <Popover
      {...rest}
      ref={mergeRefs(card, ref)}
      open={state.current && !disabled}
      onOpenChange={(next) => {
        clear();
        if (!next) {
          setPinned(false);
          suppressFocus.current = true;
          queueMicrotask(() => {
            suppressFocus.current = false;
          });
        }
        request.current(next);
      }}
      autoFocus={pinned}
      trigger={(binding) =>
        trigger({
          ...binding,
          ref: mergeRefs(binding.ref, anchor),
          disabled,
          onClick: () => {
            if (!disabled) {
              clear();
              setPinned(true);
              request.current(true);
            }
          },
          onPointerEnter: () => show(false),
          onPointerLeave: hide,
          onFocus: () => {
            if (!suppressFocus.current) show(true);
          },
          onBlur: hide,
        })
      }
      onPointerEnter={(event) => {
        clear();
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        hide();
        onPointerLeave?.(event);
      }}
      onFocusCapture={(event) => {
        clear();
        onFocusCapture?.(event);
      }}
      onBlurCapture={(event) => {
        hide();
        onBlurCapture?.(event);
      }}
    />
  );
}
