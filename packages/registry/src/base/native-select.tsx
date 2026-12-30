"use client";

import { useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import {
  FIELD_HEIGHT_CLASSES,
  FIELD_VARIANT_CLASSES,
  type FieldVariant,
  type Size,
} from "@/lib/utils/scales";
import { Spinner } from "@/ui/base/spinner";

/** A value of `size`: the field's height, padding and text size, from `xs` to `3xl`. */
export type NativeSelectSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with a line along the bottom. */
export type NativeSelectVariant = FieldVariant;

/* Same height ladder as Input and Button — form rows sit flush. */
const SIZES: Record<
  NativeSelectSize,
  { field: string; label: string; helper: string }
> = {
  xs: {
    field: `${FIELD_HEIGHT_CLASSES["xs"]} ps-2.5 text-xs`,
    label: "text-xs",
    helper: "text-2xs",
  },
  sm: {
    field: `${FIELD_HEIGHT_CLASSES["sm"]} ps-3 text-sm`,
    label: "text-xs",
    helper: "text-xs",
  },
  md: {
    field: `${FIELD_HEIGHT_CLASSES["md"]} ps-3.5 text-control`,
    label: "text-sm",
    helper: "text-xs",
  },
  lg: {
    field: `${FIELD_HEIGHT_CLASSES["lg"]} ps-4 text-base`,
    label: "text-sm",
    helper: "text-sm",
  },
  xl: {
    field: `${FIELD_HEIGHT_CLASSES["xl"]} ps-4 text-base`,
    label: "text-base",
    helper: "text-sm",
  },
  "2xl": {
    field: `${FIELD_HEIGHT_CLASSES["2xl"]} ps-5 text-lg`,
    label: "text-lg",
    helper: "text-base",
  },
  "3xl": {
    field: `${FIELD_HEIGHT_CLASSES["3xl"]} ps-6 text-xl`,
    label: "text-xl",
    helper: "text-lg",
  },
};

/** One option in NativeSelect's `options`, rendered as an `<option>`. */
export interface NativeSelectOption {
  /** The value the form submits and `onChange` reads when this option is chosen. */
  value: string;
  /** The option's text. A native `<option>` shows text only. */
  label: string;
  /** Keeps the option in the list but stops it being chosen. */
  disabled?: boolean;
}

/** Options under a heading in NativeSelect's `options`, rendered as an `<optgroup>`. */
export interface NativeSelectOptionGroup {
  /** The group's heading. */
  label: string;
  /** The options under the heading. */
  options: NativeSelectOption[];
  /** Stops every option in the group being chosen. */
  disabled?: boolean;
}

/** The props NativeSelect takes besides its name, plus every `<select>` attribute except `size`. */
export interface NativeSelectBaseProps extends Omit<
  ComponentProps<"select">,
  "size" | "aria-label"
> {
  /** A hint under the field. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the select and turns the border to the danger color. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** The text of a disabled first option with an empty value, such as "Choose a city…", shown until the reader picks one. */
  placeholder?: string;
  /** Shows a spinner in place of the chevron while the options load. The field stays focusable and sets `aria-busy`, but doesn't open or change. */
  loading?: boolean;
  /** Sets the height, padding and text size together, matching Input's and Button's heights at the same step. */
  size?: NativeSelectSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and keeps a line along its bottom edge. */
  variant?: NativeSelectVariant;
  /** The options as data, in place of `<option>` children. Put an option group in the array to list its options under a heading. */
  options?: (NativeSelectOption | NativeSelectOptionGroup)[];
  /** An icon inside the field at its start, such as a flag. Add `aria-hidden` to it; the chosen option names the field's value. */
  start?: ReactNode;
  /** Classes for the field's outer box, which holds the label, the select and the hints. `className` styles the select itself. */
  wrapperClassName?: string;
}

/**
 * NativeSelect's props. Pass a visible `label` or an `aria-label`: the type refuses a
 * field with neither, so every field has an accessible name.
 */
export type NativeSelectProps = NativeSelectBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label": string;
      }
  );

/**
 * The browser's own `<select>`, with its label, description and error wired to it and a
 * chevron of its own. Pass the options as `options`, or `<option>` elements as `children`; the open list is the
 * platform's, which on a phone is its own picker. For a list drawn in your theme, use Select.
 */
export function NativeSelect({
  label,
  description,
  error,
  placeholder,
  loading = false,
  size = "md",
  variant = "outline",
  options,
  start,
  wrapperClassName,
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
  /* `error={true}` marks the control invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const sizes = SIZES[size];
  const hasHelper = Boolean(errorText || description);
  /* The value before a change, to put back one that slips through while loading. */
  const settledValue = useRef("");

  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  const field = (
    <span
      /* The box holding the select with its start icon and chevron. */
      data-slot="native-select-control"
      className={cn("relative block", !label && !hasHelper && wrapperClassName)}
    >
      {start && (
        <span
          /* The icon inside the field at its start. */
          data-slot="native-select-start"
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 start-3 flex items-center [&_svg]:size-[1.1em]",
            variant === "soft" ? "text-muted" : "text-subtle",
          )}
        >
          {start}
        </span>
      )}
      <select
        /* The select itself. */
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
          start && "ps-9",
          sizes.field,
          FIELD_VARIANT_CLASSES[variant],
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
        {options?.map((item) =>
          "options" in item ? (
            <optgroup
              key={item.label}
              label={item.label}
              disabled={item.disabled}
            >
              {item.options.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.label}
                </option>
              ))}
            </optgroup>
          ) : (
            <option
              key={item.value}
              value={item.value}
              disabled={item.disabled}
            >
              {item.label}
            </option>
          ),
        )}
        {children}
      </select>
      {/* Own chevron (spinner while loading) — logical end position, so it mirrors in RTL. */}
      {loading ? (
        <Spinner className="pointer-events-none absolute end-3 top-1/2 size-[1em] -translate-y-1/2 text-subtle" />
      ) : (
        <svg
          /* The chevron at the field's end, replaced by a spinner while loading. */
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
    <span
      /* The field's outer box: its label, the select and its hints. It takes `wrapperClassName`. */
      data-slot="native-select-field"
      className={cn("block", disabled && "opacity-70", wrapperClassName)}
    >
      {label && (
        <label
          /* The visible label above the field. */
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
          /* The hint under the field. */
          data-slot="native-select-description"
          id={descriptionId}
          className={cn("mt-1.5 block text-muted", sizes.helper)}
        >
          {description}
        </span>
      )}
      {errorText && (
        <span
          /* The error message under the hint. */
          data-slot="native-select-error"
          id={errorId}
          /* Described, not live: a live error can be read twice, so the app moves focus on submit. */
          className={cn("mt-1.5 block text-danger-text", sizes.helper)}
        >
          {errorText}
        </span>
      )}
    </span>
  );
}
