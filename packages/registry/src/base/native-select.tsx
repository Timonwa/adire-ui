"use client";

import { useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { FIELD_HEIGHT, type Size } from "@/lib/utils/scales";
import { Spinner } from "@/ui/base/spinner";

export type NativeSelectSize = Size;

/* Same height ladder as Input and Button — form rows sit flush. */
const SIZES: Record<
  NativeSelectSize,
  { field: string; label: string; helper: string }
> = {
  xs: {
    field: `${FIELD_HEIGHT["xs"]} ps-2.5 text-xs`,
    label: "text-xs",
    helper: "text-2xs",
  },
  sm: {
    field: `${FIELD_HEIGHT["sm"]} ps-3 text-sm`,
    label: "text-xs",
    helper: "text-xs",
  },
  md: {
    field: `${FIELD_HEIGHT["md"]} ps-3.5 text-control`,
    label: "text-sm",
    helper: "text-xs",
  },
  lg: {
    field: `${FIELD_HEIGHT["lg"]} ps-4 text-base`,
    label: "text-sm",
    helper: "text-sm",
  },
  xl: {
    field: `${FIELD_HEIGHT["xl"]} ps-4 text-base`,
    label: "text-base",
    helper: "text-sm",
  },
  "2xl": {
    field: `${FIELD_HEIGHT["2xl"]} ps-5 text-lg`,
    label: "text-lg",
    helper: "text-base",
  },
  "3xl": {
    field: `${FIELD_HEIGHT["3xl"]} ps-6 text-xl`,
    label: "text-xl",
    helper: "text-lg",
  },
};

export interface NativeSelectBaseProps extends Omit<
  ComponentProps<"select">,
  "size" | "aria-label"
> {
  /** Muted helper line, wired via aria-describedby. */
  description?: ReactNode;
  /** Error message — sets aria-invalid and danger styling, and reads below the description. */
  error?: ReactNode;
  /** Renders a disabled empty first option ("Choose a country…"). */
  placeholder?: string;
  /** Options still arriving — the field stays focusable but ignores changes, and the chevron becomes a spinner. */
  loading?: boolean;
  size?: NativeSelectSize;
}

/**
 * Requires either a visible `label` or an explicit `aria-label`: the type refuses a
 * field with no accessible name.
 */
export type NativeSelectProps = NativeSelectBaseProps &
  (
    | { label: ReactNode; "aria-label"?: string }
    | { label?: ReactNode; "aria-label": string }
  );

/**
 * The browser's own select with Input's anatomy — label, helper/error wiring, the height
 * ladder — plus its own chevron (the native arrow can't be styled). Options are native
 * children and the open list is the platform's, which on a phone is its own picker; for
 * a list drawn from the theme, use Select.
 */
export function NativeSelect({
  label,
  description,
  error,
  placeholder,
  loading = false,
  size = "md",
  className,
  id,
  disabled,
  required,
  defaultValue,
  children,
  onChange,
  onKeyDown,
  onMouseDown,
  onFocus,
  "aria-describedby": consumerDescribedBy,
  ...props
}: NativeSelectProps) {
  /* Named first: the React Compiler can't yet compile a conditional whose test is `a && b`. */
  const showsPlaceholder = Boolean(placeholder) && props.value === undefined;
  const autoId = useId();
  const selectId = id ?? autoId;
  const descriptionId = `${selectId}-description`;
  const errorId = `${selectId}-error`;
  const sizes = SIZES[size];
  const hasHelper = Boolean(error || description);
  /* The value before a change, to put back one that slips through while loading. */
  const settledValue = useRef("");

  /* Merge, never replace: a form library may pass its own describedby. */
  /* Two steps: the React Compiler can't yet compile conditionals inside an `||`. */
  const describedByIds = [
    consumerDescribedBy,
    description ? descriptionId : undefined,
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  const describedBy = describedByIds || undefined;

  const field = (
    <span className="relative block">
      <select
        data-slot="native-select"
        id={selectId}
        /* Stays focusable while loading: a disabled field vanishes from the
				   tab order and aria-busy on it is never announced. */
        disabled={disabled}
        aria-disabled={loading || undefined}
        aria-busy={loading || undefined}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        defaultValue={defaultValue ?? (showsPlaceholder ? "" : undefined)}
        /* aria-disabled alone leaves the native control working, so while loading it
           opens on no press or key, and a change a touch picker still makes is undone. */
        onMouseDown={(event) => {
          if (loading) event.preventDefault();
          onMouseDown?.(event);
        }}
        onKeyDown={(event) => {
          const passes =
            event.key === "Tab" ||
            event.key === "Escape" ||
            event.metaKey ||
            event.ctrlKey;
          if (loading && !passes) event.preventDefault();
          onKeyDown?.(event);
        }}
        onFocus={(event) => {
          settledValue.current = event.currentTarget.value;
          onFocus?.(event);
        }}
        onChange={(event) => {
          if (loading) {
            event.currentTarget.value = settledValue.current;
            return;
          }
          settledValue.current = event.currentTarget.value;
          onChange?.(event);
        }}
        className={cn(
          "w-full appearance-none pe-9",
          sizes.field,
          "aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus:shadow-focus-danger",
          className,
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {children}
      </select>
      {/* Own chevron (spinner while loading) — logical end position, so it mirrors in RTL. */}
      {loading ? (
        <Spinner className="pointer-events-none absolute end-3 top-1/2 size-[1em] -translate-y-1/2 text-subtle" />
      ) : (
        <svg
          data-slot="native-select-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="pointer-events-none absolute end-3 top-1/2 size-[1em] -translate-y-1/2 text-subtle"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      )}
    </span>
  );

  if (!label && !hasHelper) return field;

  return (
    /* Dimmed only when disabled: a loading field is still in use, and its label keeps
       full contrast (1.4.3). */
    <span className={cn("block", disabled && "opacity-70")}>
      {label && (
        <label
          data-slot="native-select-label"
          htmlFor={selectId}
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
      {field}
      {description && (
        <span
          data-slot="native-select-description"
          id={descriptionId}
          className={cn("mt-1.5 block text-muted", sizes.helper)}
        >
          {description}
        </span>
      )}
      {error && (
        <span
          data-slot="native-select-error"
          id={errorId}
          /* An error that appears after submit must announce itself. The hint
					   stays put: the rule it states is what the reader needs most while
					   fixing the error. */
          role="alert"
          className={cn("mt-1.5 block text-danger-text", sizes.helper)}
        >
          {error}
        </span>
      )}
    </span>
  );
}
