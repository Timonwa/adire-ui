"use client";

import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { FIELD_HEIGHT, FIELD_TEXT, type Size } from "@/lib/utils/scales";
import { Spinner } from "@/ui/base/spinner";

export type InputSelectSize = Size;
/** Logical sides, so the select swaps ends in RTL along with everything else. */
export type InputSelectPosition = "start" | "end";

export interface InputSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/* Input's ladder, so the frame lines up with a plain Input or Button in the same row.
   The select keeps room at its end for the chevron. */
const SIZES: Record<
  InputSelectSize,
  { input: string; select: string; label: string; helper: string }
> = {
  xs: {
    input: FIELD_TEXT["xs"],
    select: "ps-2 pe-6 text-xs",
    label: "text-xs",
    helper: "text-2xs",
  },
  sm: {
    input: FIELD_TEXT["sm"],
    select: "ps-2.5 pe-7 text-sm",
    label: "text-xs",
    helper: "text-xs",
  },
  md: {
    input: FIELD_TEXT["md"],
    select: "ps-3 pe-8 text-sm",
    label: "text-sm",
    helper: "text-xs",
  },
  lg: {
    input: FIELD_TEXT["lg"],
    select: "ps-3 pe-8 text-base",
    label: "text-sm",
    helper: "text-sm",
  },
  xl: {
    input: FIELD_TEXT["xl"],
    select: "ps-3.5 pe-9 text-base",
    label: "text-base",
    helper: "text-sm",
  },
  "2xl": {
    input: FIELD_TEXT["2xl"],
    select: "ps-4 pe-10 text-lg",
    label: "text-lg",
    helper: "text-base",
  },
  "3xl": {
    input: FIELD_TEXT["3xl"],
    select: "ps-5 pe-11 text-xl",
    label: "text-xl",
    helper: "text-lg",
  },
};

export interface InputSelectBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "aria-label"
> {
  /** Muted helper line, wired via aria-describedby. */
  description?: ReactNode;
  /** Error message — sets aria-invalid and danger styling, and reads below the description. */
  error?: ReactNode;
  size?: InputSelectSize;
  selectOptions: InputSelectOption[];
  selectValue?: string;
  selectDefaultValue?: string;
  onSelectChange?: (value: string) => void;
  /** The select's accessible name — the visible label names the input, not both. */
  selectLabel: string;
  /** Renders a disabled empty first option ("Code…"). */
  selectPlaceholder?: string;
  selectPosition?: InputSelectPosition;
  /** Options still arriving — the select waits with a spinner and cannot be opened. */
  loading?: boolean;
}

/**
 * Requires either a visible `label` or an explicit `aria-label`: the type refuses a
 * field with no accessible name.
 */
export type InputSelectProps = InputSelectBaseProps &
  (
    | { label: ReactNode; "aria-label"?: string }
    | { label?: ReactNode; "aria-label": string }
  );

/**
 * An input and a select in one frame — amount + currency, phone + dial code. The
 * frame carries the border and focus ring; the two native controls inside are bare,
 * so they stay real form fields (validation, autofill, form libraries) while reading
 * as one.
 */
export function InputSelect({
  label,
  description,
  error,
  size = "md",
  selectOptions,
  selectValue,
  selectDefaultValue,
  onSelectChange,
  selectLabel,
  selectPlaceholder,
  selectPosition = "end",
  loading = false,
  className,
  id,
  disabled,
  required,
  "aria-describedby": consumerDescribedBy,
  ...props
}: InputSelectProps) {
  /* Named first: the React Compiler can't yet compile a conditional whose test is `a && b`. */
  const showsPlaceholder =
    Boolean(selectPlaceholder) && selectValue === undefined;
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const sizes = SIZES[size];
  const hasHelper = Boolean(error || description);
  const selectAtStart = selectPosition === "start";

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

  /* The frame owns the chrome, so the controls drop the forms-layer border, ring and
     background and take only the ladder's height and padding. outline-hidden, not
     outline-none: it still shows in forced-colors mode. */
  const bareControl = cn(
    FIELD_HEIGHT[size],
    "rounded-none border-0 bg-transparent shadow-none hover:border-0 focus:border-0 focus:shadow-none focus:ring-0 focus:outline-hidden",
  );

  const select = (
    <span className="relative flex shrink-0">
      <select
        data-slot="input-select-select"
        value={selectValue}
        defaultValue={selectDefaultValue ?? (showsPlaceholder ? "" : undefined)}
        onChange={(event) => {
          if (!loading) onSelectChange?.(event.target.value);
        }}
        /* aria-disabled alone would still let it open; these keep it shut while
				   loading, and Tab still moves past it. */
        onMouseDown={(event) => {
          if (loading) event.preventDefault();
        }}
        onKeyDown={(event) => {
          if (loading && event.key !== "Tab") event.preventDefault();
        }}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        /* Stays focusable while loading: a disabled field vanishes from the tab
           order and aria-busy on it is never announced. */
        aria-disabled={loading || undefined}
        aria-busy={loading || undefined}
        aria-label={selectLabel}
        className={cn(
          bareControl,
          "cursor-pointer appearance-none text-text",
          selectAtStart
            ? "border-e border-border-strong"
            : "border-s border-border-strong",
          sizes.select,
        )}
      >
        {selectPlaceholder && (
          <option value="" disabled>
            {selectPlaceholder}
          </option>
        )}
        {selectOptions.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      {loading ? (
        <Spinner className="pointer-events-none absolute end-2 top-1/2 size-[1em] -translate-y-1/2 text-subtle" />
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          data-slot="input-select-indicator"
          className="pointer-events-none absolute end-2 top-1/2 size-[1em] -translate-y-1/2 text-subtle"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      )}
    </span>
  );

  const field = (
    <span
      data-slot="input-select-field"
      className={cn(
        "flex w-full items-stretch overflow-hidden rounded-md border border-border-strong bg-field transition-colors",
        "focus-within:border-border-focus focus-within:ring-3 focus-within:ring-accent-soft",
        error &&
          "border-danger focus-within:border-danger focus-within:ring-danger-soft",
      )}
    >
      {selectAtStart && select}
      <input
        data-slot="input-select"
        id={inputId}
        disabled={disabled}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(bareControl, "min-w-0 flex-1", sizes.input, className)}
        {...props}
      />
      {!selectAtStart && select}
    </span>
  );

  if (!label && !hasHelper) return field;

  return (
    <span className={cn("block", disabled && "opacity-70")}>
      {label && (
        <label
          htmlFor={inputId}
          data-slot="input-select-label"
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
          id={descriptionId}
          data-slot="input-select-description"
          className={cn("mt-1.5 block text-muted", sizes.helper)}
        >
          {description}
        </span>
      )}
      {error && (
        <span
          id={errorId}
          data-slot="input-select-error"
          /* An error that appears after submit must announce itself. */
          role="alert"
          className={cn("mt-1.5 block text-danger-text", sizes.helper)}
        >
          {error}
        </span>
      )}
    </span>
  );
}
