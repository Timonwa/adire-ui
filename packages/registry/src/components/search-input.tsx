"use client";

import { useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { IconButton } from "@/ui/base/icon-button";
import { Spinner } from "@/ui/base/spinner";
import { Field } from "@/ui/components/field";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  FIELD_BUTTON_SIZES,
  FIELD_HEIGHT,
  FIELD_TEXT,
  type Size,
} from "@/lib/utils/scales";

export type SearchInputSize = Size;

/* The clear button sits one step under the field, so it fits inside it. */
/* Lucide `search` and `x`. */
const SEARCH_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);
const CLEAR_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export interface SearchInputBaseProps extends Omit<
  ComponentProps<"input">,
  "type" | "size" | "aria-label"
> {
  /** Muted helper line, wired via aria-describedby. */
  description?: ReactNode;
  /** Error message — sets aria-invalid and danger styling, and reads below the description. */
  error?: ReactNode;
  size?: SearchInputSize;
  /** Results still arriving: a spinner shows, inside the clear button when there is one. */
  loading?: boolean;
  /** Shows the clear button while there is text; called when it is pressed. */
  onClear?: () => void;
  clearLabel?: string;
}

/**
 * Requires either a visible `label` or an explicit `aria-label`: the type refuses a
 * field with no accessible name.
 */
export type SearchInputProps = SearchInputBaseProps &
  (
    | { label: ReactNode; "aria-label"?: string }
    | { label?: ReactNode; "aria-label": string }
  );

interface SearchControlProps extends Omit<
  SearchInputBaseProps,
  "description" | "error"
> {
  "aria-label"?: string;
}

/* The control on its own; Field wires the label and messages to it when there are any. */
function SearchControl({
  size = "md",
  loading = false,
  onClear,
  clearLabel = "Clear search",
  value,
  disabled,
  className,
  ref,
  ...props
}: SearchControlProps) {
  const hasValue = value !== undefined && String(value).length > 0;
  const showClear = Boolean(onClear) && hasValue;
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);

  return (
    <span className="relative block">
      <span
        aria-hidden="true"
        data-slot="search-input-icon"
        className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-subtle [&_svg]:size-[1.1em]"
      >
        {SEARCH_ICON}
      </span>
      <input
        ref={mergedRef}
        data-slot="search-input"
        type="search"
        value={value}
        disabled={disabled}
        aria-busy={loading || undefined}
        className={cn(
          "w-full ps-9",
          FIELD_HEIGHT[size],
          FIELD_TEXT[size],
          (showClear || loading) && "pe-10",
          /* One clear control, ours — the browser's cancel button would be a second. */
          "[&::-webkit-search-cancel-button]:hidden",
          "aria-invalid:border-danger aria-invalid:focus:border-danger aria-invalid:focus:shadow-focus-danger",
          className,
        )}
        {...props}
      />
      {loading && !showClear && (
        <Spinner className="pointer-events-none absolute end-3 top-1/2 size-[1em] -translate-y-1/2 text-subtle" />
      )}
      {showClear && (
        /* While loading the button stays and shows the spinner, so a focused clear
           button keeps its focus (2.4.3). */
        <IconButton
          label={clearLabel}
          size={FIELD_BUTTON_SIZES[size]}
          variant="ghost"
          tone="neutral"
          loading={loading}
          disabled={disabled}
          onClick={() => {
            onClear?.();
            /* The button goes once the text does, so focus would fall to the page. */
            inputRef.current?.focus();
          }}
          className="absolute end-1.5 top-1/2 -translate-y-1/2"
        >
          {CLEAR_ICON}
        </IconButton>
      )}
    </span>
  );
}

/**
 * A search field: a magnifier at the start, a clear button that appears once there is
 * text, and a spinner while results are on their way. A real `type="search"` input, so
 * the platform's Escape-to-clear and history behave; the clear button is a control of
 * its own, which is why it cannot live in Input's decorative `end` slot.
 */
export function SearchInput({
  label,
  description,
  error,
  required,
  size = "md",
  ...props
}: SearchInputProps) {
  const control = <SearchControl size={size} required={required} {...props} />;
  /* Messages still need wiring when the field is named by aria-label alone. */
  if (!label && !description && !error) return control;
  return (
    <Field
      label={label}
      description={description}
      error={error}
      required={required}
      size={size}
    >
      {control}
    </Field>
  );
}
