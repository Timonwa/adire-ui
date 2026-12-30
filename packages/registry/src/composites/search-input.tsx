"use client";

import { useRef, useState } from "react";
import type {
  ChangeEvent,
  ComponentProps,
  KeyboardEvent,
  ReactNode,
} from "react";
import { useFormReset } from "@/lib/utils/state";
import { IconButton } from "@/ui/base/icon-button";
import { Spinner } from "@/ui/base/spinner";
import { Field } from "@/ui/composites/field";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  FIELD_BUTTON_SIZE_FOR,
  FIELD_HEIGHT_CLASSES,
  FIELD_TEXT_CLASSES,
  FIELD_VARIANT_CLASSES,
  type FieldVariant,
  type Size,
} from "@/lib/utils/scales";

/** A value of `size`: the field's height, padding and text size, from `xs` to `3xl`. */
export type SearchInputSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with a line along the bottom. */
export type SearchInputVariant = FieldVariant;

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

/** The props SearchInput takes besides its name, plus every `<input>` attribute except `type` and `size`. */
export interface SearchInputBaseProps extends Omit<
  ComponentProps<"input">,
  "type" | "size" | "aria-label" | "onSubmit"
> {
  /** A hint under the field, such as what can be searched. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the input and turns the border to the danger color. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Sets the field's height, padding and text size, and the clear button's size with them. */
  size?: SearchInputSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and keeps a line along its bottom edge. */
  variant?: SearchInputVariant;
  /**
   * Marks results as on their way: the input sets `aria-busy` and a spinner shows at the
   * end, inside the clear button when there is one, which then ignores presses.
   * @default false
   */
  loading?: boolean;
  /**
   * Called after the field is cleared, by the clear button or by Escape. The field
   * empties itself either way, and `onChange` hears the empty value.
   */
  onClear?: () => void;
  /** Called with the text when the reader presses Enter, such as to run the search. */
  onSubmit?: (value: string) => void;
  /**
   * The clear button's accessible name.
   * @default "Clear search"
   */
  clearLabel?: string;
}

/**
 * SearchInput's props. Pass a visible `label` or an `aria-label`: the type refuses a
 * field with neither, so every field has an accessible name.
 */
export type SearchInputProps = SearchInputBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label, such as in a toolbar. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label, such as in a toolbar. */
        "aria-label": string;
      }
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
  variant = "outline",
  loading = false,
  onClear,
  onSubmit,
  clearLabel = "Clear search",
  value,
  defaultValue,
  onChange,
  onKeyDown,
  disabled,
  readOnly,
  className,
  ref,
  ...props
}: SearchControlProps) {
  /* Tracks the text only to show the clear button when `value` isn't controlled. */
  const [ownText, setOwnText] = useState(String(defaultValue ?? ""));
  const text = value !== undefined ? String(value) : ownText;
  const showClear = text.length > 0 && !disabled && !readOnly;
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  useFormReset(inputRef, () => setOwnText(inputRef.current?.value ?? ""));

  /* Empties the input the way typing would: React's setter is bypassed and an input
     event fired, so a controlled parent's onChange gets the empty value too. */
  const clear = () => {
    const input = inputRef.current;
    if (!input) return;
    const setValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setValue?.call(input, "");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    onClear?.();
  };

  return (
    <span className="relative block">
      <span
        aria-hidden="true"
        /* The magnifier icon inside the field at its start. */
        data-slot="search-input-icon"
        className={cn(
          "pointer-events-none absolute inset-y-0 start-3 flex items-center [&_svg]:size-[1.1em]",
          variant === "soft" ? "text-muted" : "text-subtle",
        )}
      >
        {SEARCH_ICON}
      </span>
      <input
        ref={mergedRef}
        /* The search input itself. */
        data-slot="search-input"
        type="search"
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        readOnly={readOnly}
        onChange={(event: ChangeEvent<HTMLInputElement>) => {
          setOwnText(event.target.value);
          onChange?.(event);
        }}
        onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key === "Enter") onSubmit?.(event.currentTarget.value);
          /* Clears before anything else hears Escape, such as a dialog the field sits in. */
          if (event.key === "Escape" && showClear) {
            event.preventDefault();
            event.stopPropagation();
            clear();
          }
        }}
        aria-busy={loading || undefined}
        className={cn(
          "w-full ps-9",
          FIELD_HEIGHT_CLASSES[size],
          FIELD_TEXT_CLASSES[size],
          (showClear || loading) && "pe-10",
          /* One clear control, ours — the browser's cancel button would be a second. */
          "[&::-webkit-search-cancel-button]:hidden",
          FIELD_VARIANT_CLASSES[variant],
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
          size={FIELD_BUTTON_SIZE_FOR[size]}
          variant="ghost"
          tone="neutral"
          loading={loading}
          disabled={disabled}
          onClick={() => {
            clear();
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
 * A native `type="search"` input with a magnifier at its start, a clear button once it
 * holds text, and a spinner while results load. The clear button and Escape empty it,
 * controlled or not.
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
