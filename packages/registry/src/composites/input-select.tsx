"use client";

import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import {
  FIELD_HEIGHT_CLASSES,
  FIELD_TEXT_CLASSES,
  type Size,
  FOCUS_RING_INSET,
} from "@/lib/utils/scales";
import { Select } from "@/ui/composites/select";

/** A value of `size`: the frame's height and the text size together, on Input's steps from `xs` to `3xl`. */
export type InputSelectSize = Size;
/** A value of `selectPosition`: the end of the frame the select sits at. Logical, so it swaps sides in right-to-left. */
export type InputSelectPosition = "start" | "end";

/** One option in the select. */
export interface InputSelectOption {
  /** The value `onSelectChange` reports and a form submits under `selectName`. */
  value: string;
  /** What the option shows, in the list and in the select once chosen. */
  label: string;
  /** Keeps the option in the list but stops it being chosen. */
  disabled?: boolean;
}

/* Input's ladder, so the frame lines up with a plain Input or Button in the same row.
   The select keeps room at its end for the chevron. */
const SIZES: Record<
  InputSelectSize,
  { input: string; select: string; label: string; helper: string }
> = {
  xs: {
    input: FIELD_TEXT_CLASSES["xs"],
    select: "ps-2 pe-6 text-xs",
    label: "text-xs",
    helper: "text-2xs",
  },
  sm: {
    input: FIELD_TEXT_CLASSES["sm"],
    select: "ps-2.5 pe-7 text-sm",
    label: "text-xs",
    helper: "text-xs",
  },
  md: {
    input: FIELD_TEXT_CLASSES["md"],
    select: "ps-3 pe-8 text-sm",
    label: "text-sm",
    helper: "text-xs",
  },
  lg: {
    input: FIELD_TEXT_CLASSES["lg"],
    select: "ps-3 pe-8 text-base",
    label: "text-sm",
    helper: "text-sm",
  },
  xl: {
    input: FIELD_TEXT_CLASSES["xl"],
    select: "ps-3.5 pe-9 text-base",
    label: "text-base",
    helper: "text-sm",
  },
  "2xl": {
    input: FIELD_TEXT_CLASSES["2xl"],
    select: "ps-4 pe-10 text-lg",
    label: "text-lg",
    helper: "text-base",
  },
  "3xl": {
    input: FIELD_TEXT_CLASSES["3xl"],
    select: "ps-5 pe-11 text-xl",
    label: "text-xl",
    helper: "text-lg",
  },
};

/** The props InputSelect takes besides its name, plus every `<input>` attribute except `size`, which reach the input. */
export interface InputSelectBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "aria-label"
> {
  /** A hint under the frame. Screen readers read it with both the input and the select, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the hint. It sets `aria-invalid` on both controls and the danger border on the frame. */
  error?: ReactNode;
  /** Sets the frame's height and the text size together, on the same steps as Input. */
  size?: InputSelectSize;
  /** The select's options, in order. */
  selectOptions: InputSelectOption[];
  /** The select's chosen value, to control it. Pair it with `onSelectChange`. */
  selectValue?: string;
  /**
   * The select's value at first when you don't pass `selectValue`.
   * @default the first enabled option, or none with `selectPlaceholder`
   */
  selectDefaultValue?: string;
  /** Called with an option's `value` when the reader chooses it in the select. */
  onSelectChange?: (value: string) => void;
  /** The select's accessible name, such as "Currency". The visible `label` names only the input. */
  selectLabel: string;
  /** Submits the select's value with a form under this name, beside the input's `name`. */
  selectName?: string;
  /** The text the select shows while nothing is chosen. Setting it also stops the select starting on its first option. */
  selectPlaceholder?: string;
  /** The end of the frame the select sits at. `end` suits a currency after an amount, `start` a dial code before a number. */
  selectPosition?: InputSelectPosition;
  /** Shows that the select's options are still arriving: it shows a spinner and won't open. The input still works. */
  loading?: boolean;
}

/**
 * InputSelect's props. Pass a visible `label` or an `aria-label`: the type refuses a
 * field with neither, so the input always has an accessible name.
 */
export type InputSelectProps = InputSelectBaseProps &
  (
    | {
        /** The visible label above the frame, which names the input. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The input's accessible name when the field has no visible label. */
        "aria-label"?: string;
      }
    | {
        /** The visible label above the frame, which names the input. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The input's accessible name when the field has no visible label. */
        "aria-label": string;
      }
  );

/**
 * An input and a select in one frame, such as an amount and its currency or a phone
 * number and its dial code. The frame carries the border and focus ring; the input
 * and Adire UI's Select inside are bare, so they read as one field while each stays a
 * real control.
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
  selectName,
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
  const firstOption = selectOptions.find((option) => !option.disabled);
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const sizes = SIZES[size];
  const hasHelper = Boolean(error || description);
  const selectAtStart = selectPosition === "start";

  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    error ? errorId : undefined,
  );

  /* The frame owns the chrome, so the controls drop the forms-layer border, ring and
     background and take only the ladder's height and padding. outline-hidden, not
     outline-none: it still shows in forced-colors mode. */
  const bareControl = cn(
    FIELD_HEIGHT_CLASSES[size],
    "rounded-none border-0 bg-transparent shadow-none hover:border-0 focus:border-0 focus:shadow-none focus:ring-0 focus:outline-hidden",
  );

  /* Adire UI's Select, bare inside the frame: its list is drawn from the theme and sits in
     the top layer, so the frame's overflow can't clip it. With no placeholder it starts
     on the first option, as a native select would. */
  const select = (
    <span className="flex shrink-0">
      <Select
        aria-label={selectLabel}
        name={selectName}
        options={selectOptions}
        value={selectValue}
        defaultValue={
          selectDefaultValue ??
          (selectPlaceholder ? undefined : firstOption?.value)
        }
        onValueChange={onSelectChange}
        placeholder={selectPlaceholder}
        size={size}
        loading={loading}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          bareControl,
          /* The frame shows focus for the pair, so the select also rings itself when the
             keyboard reaches it: otherwise only the caret's absence says focus moved. */
          FOCUS_RING_INSET,
          /* The bare control hides its outline, so its style comes back with the ring. */
          "focus-visible:outline-solid",
          "text-text",
          selectAtStart
            ? "border-e border-border-strong"
            : "border-s border-border-strong",
          sizes.select,
        )}
      />
    </span>
  );

  const field = (
    <span
      /* The frame holding the input and the select, which draws the border and focus ring. */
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
        /* The input, which takes `className`. */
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
          /* The visible label above the frame. */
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
          /* The hint under the frame. */
          data-slot="input-select-description"
          className={cn("mt-1.5 block text-muted", sizes.helper)}
        >
          {description}
        </span>
      )}
      {error && (
        <span
          id={errorId}
          /* The error message under the hint. */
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
