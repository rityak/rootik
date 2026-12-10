import { type HTMLAttributes, type Ref, useEffect, useState } from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { Tooltip } from "../overlays/tooltip";

export interface TruncateProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly text: string;
}
/** Single-line ellipsis; full text remains available to assistive technology. */
export function Truncate({ ref, text, className, tabIndex, ...rest }: TruncateProps) {
  const [node, setNode] = useState<HTMLSpanElement | null>(null);
  const [overflow, setOverflow] = useState(false);
  const mergedRef = useMergedRefs(ref, setNode);
  // biome-ignore lint/correctness/useExhaustiveDependencies: Text changes can change scrollWidth without resizing the element.
  useEffect(() => {
    if (!node) return;
    const measure = () => setOverflow(node.scrollWidth > node.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    node.ownerDocument.fonts.addEventListener("loadingdone", measure);
    return () => {
      observer.disconnect();
      node.ownerDocument.fonts.removeEventListener("loadingdone", measure);
    };
  }, [node, text]);
  return (
    <span className="rk-truncate-wrap">
      <Tooltip content={text} disabled={!overflow}>
        <span
          ref={mergedRef}
          className={cx("rk-truncate", className)}
          tabIndex={tabIndex ?? (overflow ? 0 : undefined)}
          {...rest}
        >
          {text}
        </span>
      </Tooltip>
    </span>
  );
}
