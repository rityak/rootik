import {
  createContext,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
} from "react";
import { cx } from "../lib/cx";

export type AccordionMode = "single" | "multiple";
export type AccordionVariant = "default" | "row";

interface AccordionContextValue {
  readonly openValues: readonly string[];
  readonly variant: AccordionVariant;
  readonly toggle: (value: string) => void;
}

const AccordionContext = /*#__PURE__*/ createContext<AccordionContextValue>({
  openValues: [],
  variant: "default",
  toggle: () => undefined,
});

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly type?: AccordionMode;
  readonly variant?: AccordionVariant;
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly onValueChange?: (value: string[]) => void;
}

export function Accordion({
  ref,
  type = "multiple",
  variant = "default",
  value,
  defaultValue = [],
  onValueChange,
  className,
  children,
  ...rest
}: AccordionProps) {
  const [internal, setInternal] = useState<readonly string[]>(defaultValue);
  const current = value !== undefined ? value : internal;

  const toggle = useCallback(
    (itemValue: string) => {
      const isOpen = current.includes(itemValue);
      let next: string[];
      if (type === "single") {
        next = isOpen ? [] : [itemValue];
      } else {
        next = isOpen ? current.filter((v) => v !== itemValue) : [...current, itemValue];
      }
      if (value === undefined) {
        setInternal(next);
      }
      onValueChange?.(next);
    },
    [type, current, value, onValueChange],
  );

  const ctx = useMemo<AccordionContextValue>(
    () => ({ openValues: current, variant, toggle }),
    [current, variant, toggle],
  );

  return (
    <AccordionContext value={ctx}>
      <div ref={ref} className={cx("rk-accordion", className)} data-rk-variant={variant} {...rest}>
        {children}
      </div>
    </AccordionContext>
  );
}

export interface AccordionItemProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  readonly ref?: Ref<HTMLDivElement>;
  readonly value: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly leading?: ReactNode;
  readonly meta?: ReactNode;
  readonly trailing?: ReactNode;
  readonly disabled?: boolean;
}

export function AccordionItem({
  ref,
  value,
  title,
  description,
  leading,
  meta,
  trailing,
  disabled = false,
  children,
  className,
  ...rest
}: AccordionItemProps) {
  const { openValues, variant, toggle } = useContext(AccordionContext);
  const isOpen = openValues.includes(value);
  const baseId = useId();
  const triggerId = `${baseId}-trigger`;
  const contentId = `${baseId}-content`;

  const hasLeading = leading != null && leading !== false;
  const hasDesc = description != null && description !== false;
  const hasMeta = meta != null && meta !== false;
  const hasTrailing = trailing != null && trailing !== false;

  return (
    <div
      ref={ref}
      className={cx("rk-accordion-item", className)}
      data-rk-open={isOpen ? "true" : undefined}
      data-rk-variant={variant}
      data-rk-disabled={disabled ? "true" : undefined}
      {...rest}
    >
      <div className="rk-accordion-head">
        <button
          id={triggerId}
          type="button"
          disabled={disabled}
          aria-expanded={isOpen}
          aria-controls={isOpen ? contentId : undefined}
          className="rk-accordion-trigger"
          onClick={() => {
            if (!disabled) {
              toggle(value);
            }
          }}
        >
          <span className="rk-accordion-chevron" aria-hidden="true">
            <svg
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4.5 2.5 8 6l-3.5 3.5" />
            </svg>
          </span>
          {hasLeading ? <span className="rk-accordion-leading">{leading}</span> : null}
          <span className="rk-accordion-main">
            <span className="rk-accordion-title">{title}</span>
            {hasDesc ? <span className="rk-accordion-desc">{description}</span> : null}
          </span>
          {hasMeta ? <span className="rk-accordion-meta">{meta}</span> : null}
        </button>
        {hasTrailing ? <div className="rk-accordion-trailing">{trailing}</div> : null}
      </div>

      {isOpen ? (
        <section id={contentId} aria-labelledby={triggerId} className="rk-accordion-content">
          {children}
        </section>
      ) : null}
    </div>
  );
}
