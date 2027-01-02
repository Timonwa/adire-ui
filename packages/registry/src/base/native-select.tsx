"use client";

import { useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import { useFormReset } from "@/lib/utils/state";
import {
  FIELD_HEIGHT_CLASSES,
  FIELD_VARIANT_CLASSES,
  type FieldVariant,
  type Size,
  FIELD_END_ICON,
  FIELD_INVALID,
  FIELD_TEXT_CLASSES,
  FIELD_SLOT,
  DISABLED_BOX,
} from "@/lib/utils/scales";
import { FieldMessages, type FieldMessageSlots } from "@/ui/base/field-shared";
import { Label } from "@/ui/base/label";
import { Spinner } from "@/ui/base/spinner";

const MESSAGE_SLOTS: FieldMessageSlots = {
  description: {
    /* The description under the field. */
    "data-slot": "native-select-description",
  },
  error: {
    /* The error message under the description. */
    "data-slot": "native-select-error",
  },
};

/** A value of `size`: the field's height, padding, and text size, from `xs` to `3xl`. */
export type NativeSelectSize = Size;
/** A value of `variant`: `outline`, a border, or `soft`, a tint with no border. */
export type NativeSelectVariant = FieldVariant;

/** One option in NativeSelect's `options`, rendered as an `<option>`. */
export interface NativeSelectOption {
  /** The value the form submits and `onChange` reads when this option is chosen. */
  value: string;
  /** The option's text. A native `<option>` shows text only. */
  label: string;
  /** Stops the reader from choosing the option, which stays in the list. */
  disabled?: boolean;
}

/** Options under a heading in NativeSelect's `options`, rendered as an `<optgroup>`. */
export interface NativeSelectOptionGroup {
  /** The group's heading. */
  label: string;
  /** The options under the heading. */
  options: NativeSelectOption[];
  /** Stops the reader from choosing any option in the group. */
  disabled?: boolean;
}

/** The props NativeSelect takes besides its name, plus every `<select>` attribute except `size`. */
export interface NativeSelectBaseProps extends Omit<
  ComponentProps<"select">,
  "size" | "aria-label"
> {
  /** A short note at the end of the label's row, such as "Optional". Screen readers read it as part of the field's description, never its name. It needs a `label`. */
  hint?: ReactNode;
  /** A description under the field. Screen readers read it with the field, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the select and turns the border to the danger color. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** The text of a disabled first option with an empty value, such as "Choose a city…", shown until the reader picks one. */
  placeholder?: string;
  /** Shows a spinner in place of the chevron while the options load. The field stays focusable and sets `aria-busy`, but doesn't open or change. */
  loading?: boolean;
  /** Sets the height, padding, and text size together. Each step is as tall as an Input's and a Button's. */
  size?: NativeSelectSize;
  /** How the field is painted: `outline` draws its border, and `soft` fills it with a tint and no border, which makes an empty field harder to spot. */
  variant?: NativeSelectVariant;
  /** The options as data, in place of `<option>` children. An entry with `options` of its own is a group, listed under its `label`. */
  options?: (NativeSelectOption | NativeSelectOptionGroup)[];
  /** An icon inside the field at its start, such as a map pin. Screen readers skip it, so the label and the options have to say what it shows. */
  start?: ReactNode;
  /** Classes for the field's outer box, which holds the label, the select, and the lines under it. `className` styles the select itself. */
  wrapperClassName?: string;
}

/**
 * NativeSelect's props. Pass a visible `label`, an `aria-label`, or an `id` that your own Label points at. The type
 * refuses a field with none of them, so every field has an accessible name.
 */
export type NativeSelectProps = NativeSelectBaseProps &
  (
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label": string;
      }
    | {
        /** The visible label above the field. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The field's accessible name when it has no visible label. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
      }
  );

/**
 * The browser's own `<select>`, with its label, description, and error wired to it and a
 * chevron at its end. Pass the options as `options`, or `<option>` elements as `children`; the open list is the
 * platform's, which on a phone is its own picker. For a list drawn in your theme, use Select.
 */
export function NativeSelect({
  label,
  hint,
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
  value,
  defaultValue,
  children,
  onChange,
  onKeyDown,
  onMouseDown,
  onFocus,
  "aria-describedby": consumerDescribedBy,
  ref,
  ...props
}: NativeSelectProps) {
  /* Named first: the React Compiler can't yet compile a conditional whose test is `a && b`. */
  const showsHint = Boolean(label && hint);
  const showsPlaceholder = Boolean(placeholder) && value === undefined;
  const autoId = useId();
  const selectId = id ?? autoId;
  const hintId = `${selectId}-hint`;
  const descriptionId = `${selectId}-description`;
  const errorId = `${selectId}-error`;
  /* `error={true}` marks the control invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const hasHelper = Boolean(errorText || description);
  /* The value before a change, to put back one that slips through while loading. */
  const settledValue = useRef("");
  const startValue = defaultValue ?? (showsPlaceholder ? "" : undefined);
  const selectRef = useRef<HTMLSelectElement>(null);
  const mergedRef = useMergedRefs(selectRef, ref);
  /* The browser puts the field back to how it first rendered, which may not be the value
     or `defaultValue` now, and React leaves alone what it thinks hasn't changed. */
  useFormReset(selectRef, () => {
    const shown = value ?? startValue;
    if (shown === undefined) return;
    const chosen = Array.isArray(shown) ? shown.map(String) : [String(shown)];
    const shownOptions = selectRef.current?.querySelectorAll("option");
    for (const option of shownOptions ?? [])
      option.selected = chosen.includes(option.value);
  });

  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    showsHint ? hintId : undefined,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  const field = (
    <span
      /* The box holding the select with its start icon and chevron. */
      data-slot="native-select-control"
      className="relative block"
    >
      {start && (
        <span
          /* The icon inside the field at its start. */
          data-slot="native-select-start"
          aria-hidden="true"
          className={cn(
            `${FIELD_SLOT} start-3`,
            variant === "soft" ? "text-muted" : "text-subtle",
          )}
        >
          {start}
        </span>
      )}
      <select
        /* The select itself. */
        data-slot="native-select"
        ref={mergedRef}
        value={value}
        id={selectId}
        /* Stays focusable while loading: a disabled field vanishes from the
				   tab order and aria-busy on it is never announced. */
        disabled={disabled}
        aria-disabled={loading || undefined}
        aria-busy={loading || undefined}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        defaultValue={startValue}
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
          "w-full appearance-none",
          FIELD_HEIGHT_CLASSES[size],
          FIELD_TEXT_CLASSES[size],
          /* After the size's own padding, which would win over it. */
          "pe-9",
          start && "ps-9",
          FIELD_VARIANT_CLASSES[variant],
          FIELD_INVALID,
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
        <Spinner className={`${FIELD_END_ICON} size-[1em]`} />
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
          className={`${FIELD_END_ICON} size-[1em]`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      )}
    </span>
  );

  /* A box that came and went with the error would remount the field and drop its focus. */
  return (
    /* Dimmed only when disabled: a loading field is still in use, and its label keeps
       full contrast (1.4.3). */
    <span
      /* The field's outer box: its label, the select, and the lines under it. It takes `wrapperClassName`. */
      data-slot="native-select-field"
      className={cn(
        "block",
        disabled && (label || hasHelper) && DISABLED_BOX,
        wrapperClassName,
      )}
    >
      {label && (
        <span className="mb-1.5 block">
          <Label
            htmlFor={selectId}
            size={size}
            required={required}
            hint={hint}
            hintId={hintId}
          >
            {label}
          </Label>
        </span>
      )}
      {field}
      <FieldMessages
        size={size}
        description={description}
        descriptionId={descriptionId}
        error={errorText}
        errorId={errorId}
        slots={MESSAGE_SLOTS}
      />
    </span>
  );
}
