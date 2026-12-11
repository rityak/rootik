import {
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";
import { Button } from "../controls/button";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
export interface SelectionBarProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  readonly ref?: Ref<HTMLElement>;
  readonly count: number;
  readonly children?: ReactNode;
  readonly onClear?: () => void;
  readonly clearLabel?: string;
  readonly label?: string;
  readonly formatCount?: (count: number) => ReactNode;
  readonly returnFocusRef?: RefObject<HTMLElement | null>;
}
export function SelectionBar({
  ref,
  count,
  children,
  onClear,
  clearLabel = "Clear selection",
  label = "Selected rows",
  formatCount,
  returnFocusRef,
  className,
  ...rest
}: SelectionBarProps) {
  const inner = useRef<HTMLElement>(null);
  const merged = useMergedRefs(ref, inner);
  const visible = count > 0;
  const ownedFocus = useRef(false);
  useLayoutEffect(() => {
    const node = visible ? inner.current : null;
    return () => {
      if (
        node &&
        (node.contains(node.ownerDocument.activeElement) ||
          (ownedFocus.current && node.ownerDocument.activeElement === node.ownerDocument.body))
      )
        returnFocusRef?.current?.focus({ preventScroll: true });
    };
  }, [visible, returnFocusRef]);
  return visible ? (
    <section
      {...rest}
      ref={merged}
      aria-label={label}
      className={cx("rk-selection-bar", className)}
      onFocusCapture={(event) => {
        rest.onFocusCapture?.(event);
        ownedFocus.current = true;
      }}
      onBlurCapture={(event) => {
        rest.onBlurCapture?.(event);
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget))
          ownedFocus.current = false;
      }}
    >
      <span role="status">{formatCount?.(count) ?? `${count} selected`}</span>
      {children}
      {onClear ? (
        <Button onClick={onClear} variant="ghost">
          {clearLabel}
        </Button>
      ) : null}
    </section>
  ) : null;
}
