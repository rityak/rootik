import { type DialogHTMLAttributes, type ReactNode, type Ref, useId, useRef, useState } from "react";
import { cx } from "../lib/cx";
import { useMergedRefs } from "../lib/merge-refs";
import { useDismissableLayer } from "./dismissable-layer";
import { useNativeDialog } from "./native-dialog";
import { Portal, PortalScope } from "./portal";

export type ModalSize = "sm" | "md" | "lg";

export interface ModalProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "title"> {
  readonly ref?: Ref<HTMLDialogElement>;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly footer?: ReactNode;
  readonly size?: ModalSize;
  readonly hideCloseButton?: boolean;
  readonly closeOnBackdropClick?: boolean;
  readonly closeLabel?: string;
}

export function Modal({
  ref,
  open,
  onOpenChange,
  title,
  description,
  footer,
  size = "md",
  hideCloseButton = false,
  closeOnBackdropClick = true,
  closeLabel = "Close",
  children,
  className,
  onCancel,
  onClose,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: ModalProps) {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(setDialog, ref);
  const titleId = useId();
  const descId = useId();

  useNativeDialog(dialog, open);
  useDismissableLayer({
    element: dialog,
    open,
    modal: true,
    onPointerOutside: closeOnBackdropClick ? () => onOpenChange(false) : undefined,
    containsPointer: (event) => {
      if (event.target !== dialog || !panelRef.current) {
        return true;
      }
      const rect = panelRef.current.getBoundingClientRect();
      return (
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom
      );
    },
  });

  if (!open) {
    return null;
  }

  const hasTitle = title != null && title !== false;
  const hasDesc = description != null && description !== false;
  const hasFooter = footer != null && footer !== false;
  const hasHeader = hasTitle || hasDesc || !hideCloseButton;

  return (
    <Portal>
      <dialog
        ref={mergedRef}
        className={cx("rk-modal", className)}
        data-rk-size={size}
        aria-labelledby={ariaLabelledBy ?? (hasTitle ? titleId : undefined)}
        aria-describedby={ariaDescribedBy ?? (hasDesc ? descId : undefined)}
        onCancel={(event) => {
          event.stopPropagation();
          onCancel?.(event);
          if (!event.defaultPrevented) {
            event.preventDefault();
            onOpenChange(false);
          }
        }}
        onClose={(event) => {
          event.stopPropagation();
          onClose?.(event);
          // StrictMode can queue a close event immediately before reopening the same node.
          if (open && !event.currentTarget.open) {
            onOpenChange(false);
          }
        }}
        {...rest}
      >
        <PortalScope>
          <div ref={panelRef} className="rk-modal-panel">
            {hasHeader ? (
              <div className="rk-modal-header">
                <div className="rk-modal-heading">
                  {hasTitle ? (
                    <h2 id={titleId} className="rk-modal-title">
                      {title}
                    </h2>
                  ) : null}
                  {hasDesc ? (
                    <p id={descId} className="rk-modal-desc">
                      {description}
                    </p>
                  ) : null}
                </div>
                {!hideCloseButton ? (
                  <button
                    type="button"
                    className="rk-modal-close"
                    aria-label={closeLabel}
                    onClick={() => onOpenChange(false)}
                  >
                    <svg
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M2.5 2.5 9.5 9.5M9.5 2.5l-7 7" />
                    </svg>
                  </button>
                ) : null}
              </div>
            ) : null}
            <div className="rk-modal-body">{children}</div>
            {hasFooter ? <div className="rk-modal-footer">{footer}</div> : null}
          </div>
        </PortalScope>
      </dialog>
    </Portal>
  );
}
