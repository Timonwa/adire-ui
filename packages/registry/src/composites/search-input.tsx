"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { useFormReset } from "@/lib/utils/state";
import { IconButton } from "@/ui/base/icon-button";
import { Input, type InputBaseProps } from "@/ui/base/input";
import { cn } from "@/lib/utils/cn";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  FIELD_BUTTON_SIZE_FOR,
  type FieldVariant,
  type Size,
} from "@/lib/utils/scales";

/** A value of `size`: the field's height, padding, and text size, from `xs` to `3xl`. */
export type SearchInputSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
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
  InputBaseProps,
  | "type"
  | "start"
  | "end"
  | "endAction"
  | "showCount"
  | "loadingPlacement"
  | "onSubmit"
> {
  /** A description under the field, such as what can be searched. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the input and turns the border to the danger color. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** Sets the field's height, padding, and text size, and the clear button's size with them. */
  size?: SearchInputSize;
  /**
   * How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot.
   * @default "outline"
   */
  variant?: SearchInputVariant;
  /**
   * Marks results as on their way: the input sets `aria-busy` and a spinner shows at the
   * end, inside the clear button when there is one, which then ignores presses.
   */
  loading?: boolean;
  /**
   * Called after the reader clears the field, with the clear button or Escape. The field
   * empties itself, and `onChange` runs first with the empty text.
   */
  onClear?: () => void;
  /** Called with the text when the reader presses Enter, such as to run the search. Inside a `<form>`, Enter submits the form as well. */
  onSubmit?: (value: string) => void;
  /** The clear button's accessible name, to change or translate. */
  clearLabel?: string;
}

/**
 * SearchInput's props. Pass a visible `label`, an `aria-label`, or an `id` that your own Label points at. The type
 * refuses a field with none of them, so every field has an accessible name.
 */
export type SearchInputProps = SearchInputBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label, such as in a toolbar. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label, such as in a toolbar. */
        "aria-label": string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label, such as in a toolbar. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
      }
  );

/**
 * A native `type="search"` input with a magnifier at its start, a clear button once it
 * holds text, and a spinner while results load. The clear button and Escape empty it,
 * controlled or not.
 */
export function SearchInput({
  size = "md",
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
}: SearchInputProps) {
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
    <Input
      /* The input. The label, the icon, the clear button's box, and the lines under the field keep Input's slots. */
      data-slot="search-input"
      {...props}
      ref={mergedRef}
      type="search"
      size={size}
      loading={loading}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      readOnly={readOnly}
      start={SEARCH_ICON}
      onChange={(event) => {
        setOwnText(event.target.value);
        onChange?.(event);
      }}
      onKeyDown={(event) => {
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
      className={cn(
        /* One clear control, ours: the browser's cancel button would be a second. */
        "[&::-webkit-search-cancel-button]:hidden",
        className,
      )}
      endAction={
        showClear && (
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
          >
            {CLEAR_ICON}
          </IconButton>
        )
      }
    />
  );
}
