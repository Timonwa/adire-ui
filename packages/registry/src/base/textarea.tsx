"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import type { Size } from "@/lib/utils/scales";

export type TextareaSize = Size;

/* Padding and text scale like Input; height comes from rows or auto-grow. */
const SIZES: Record<
  TextareaSize,
  { field: string; label: string; helper: string }
> = {
  xs: {
    field: "px-2.5 py-1.5 text-xs",
    label: "text-xs",
    helper: "text-2xs",
  },
  sm: { field: "px-3 py-1.5 text-sm", label: "text-xs", helper: "text-xs" },
  md: {
    field: "px-3.5 py-2 text-control",
    label: "text-sm",
    helper: "text-xs",
  },
  lg: { field: "px-4 py-2.5 text-base", label: "text-sm", helper: "text-sm" },
  xl: { field: "px-4 py-3 text-base", label: "text-base", helper: "text-sm" },
  "2xl": {
    field: "px-5 py-3.5 text-lg",
    label: "text-lg",
    helper: "text-base",
  },
  "3xl": { field: "px-6 py-4 text-xl", label: "text-xl", helper: "text-lg" },
};

export interface TextareaBaseProps extends Omit<
  ComponentProps<"textarea">,
  "aria-label"
> {
  /** Muted helper line, wired via aria-describedby. */
  description?: ReactNode;
  /** Error message — sets aria-invalid and danger styling, and reads below the description. */
  error?: ReactNode;
  size?: TextareaSize;
  /** Grows with the content instead of scrolling; disables manual resize. */
  autoGrow?: boolean;
  /** Upper bound for autoGrow, in rows. */
  maxRows?: number;
  /** Shows "n/maxLength" at the reading end of the helper row. */
  showCount?: boolean;
}

/**
 * Requires either a visible `label` or an explicit `aria-label`: the type refuses a
 * field with no accessible name.
 */
export type TextareaProps = TextareaBaseProps &
  (
    | { label: ReactNode; "aria-label"?: string }
    | { label?: ReactNode; "aria-label": string }
  );

/**
 * Multi-line field with Input's anatomy — label, helper/error wiring — plus
 * optional auto-grow and a character counter.
 */
export function Textarea({
  label,
  description,
  error,
  size = "md",
  autoGrow = false,
  maxRows,
  showCount = false,
  className,
  id,
  disabled,
  required,
  rows = 3,
  maxLength,
  value,
  defaultValue,
  onChange,
  "aria-describedby": consumerDescribedBy,
  ref: callerRef,
  ...props
}: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const descriptionId = `${fieldId}-description`;
  const errorId = `${fieldId}-error`;
  const countId = `${fieldId}-count`;
  const sizes = SIZES[size];
  const hasHelper = Boolean(error || description);
  const ref = useRef<HTMLTextAreaElement>(null);
  const mergedRef = useMergedRefs(ref, callerRef);
  const [typedLength, setLength] = useState(
    String(value ?? defaultValue ?? "").length,
  );
  /* Controlled, the count follows `value`: the app may change it without a keystroke. */
  const length = value === undefined ? typedLength : String(value).length;

  const resize = () => {
    const element = ref.current;
    if (!element || !autoGrow) return;
    element.style.height = "auto";
    const lineHeight =
      Number.parseFloat(getComputedStyle(element).lineHeight) || 20;
    const max = maxRows
      ? maxRows * lineHeight + element.offsetHeight - element.clientHeight
      : Infinity;
    element.style.height = `${Math.min(element.scrollHeight, max)}px`;
    element.style.overflowY = element.scrollHeight > max ? "auto" : "hidden";
  };
  const resizeOnChange = useEffectEvent(resize);

  /* Resize on mount and whenever a controlled value changes from outside. */
  useEffect(() => resizeOnChange(), [value, autoGrow, maxRows]);

  /* Named first: the React Compiler can't yet compile a conditional whose test is `a && b`. */
  const isAtLimit = Boolean(maxLength && length >= maxLength);

  /* Merge, never replace: a form library may pass its own describedby. */
  /* Two steps: the React Compiler can't yet compile conditionals inside an `||`. */
  const describedByIds = [
    consumerDescribedBy,
    description ? descriptionId : undefined,
    error ? errorId : undefined,
    showCount ? countId : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  const describedBy = describedByIds || undefined;

  return (
    <span className={cn("block", disabled && "opacity-70")}>
      {label && (
        <label
          data-slot="textarea-label"
          htmlFor={fieldId}
          className={cn("mb-1.5 block font-medium text-text", sizes.label)}
        >
          {label}
          {required && (
            <span aria-hidden="true" className="text-danger">
              {" "}
              *
            </span>
          )}
        </label>
      )}
      <textarea
        data-slot="textarea"
        ref={mergedRef}
        id={fieldId}
        rows={rows}
        maxLength={maxLength}
        disabled={disabled}
        required={required}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => {
          setLength(event.target.value.length);
          resize();
          onChange?.(event);
        }}
        className={cn(
          "block w-full",
          sizes.field,
          autoGrow && "resize-none",
          "aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus:shadow-focus-danger",
          className,
        )}
        {...props}
      />
      {(hasHelper || showCount) && (
        <span
          className={cn(
            "mt-1.5 flex items-baseline justify-between gap-3",
            sizes.helper,
          )}
        >
          <span className="flex flex-col gap-1">
            {description && (
              <span
                data-slot="textarea-description"
                id={descriptionId}
                className="text-muted"
              >
                {description}
              </span>
            )}
            {error && (
              /* An error that appears after submit must announce itself. The
							   hint stays put: the rule it states is what the reader needs
							   most while fixing the error. */
              <span
                data-slot="textarea-error"
                id={errorId}
                role="alert"
                className="text-danger-text"
              >
                {error}
              </span>
            )}
          </span>
          {showCount && (
            <span
              data-slot="textarea-count"
              id={countId}
              className={cn(
                "shrink-0 tabular-nums",
                isAtLimit ? "text-danger-text" : "text-subtle",
              )}
            >
              {maxLength ? `${length}/${maxLength}` : length}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
