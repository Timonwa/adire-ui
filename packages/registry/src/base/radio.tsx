"use client";

import { createContext, useContext, useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
  ACCENT_TONES,
  TARGET_FLOOR,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** A value of `tone`: the color of the selected radio's dot, such as `primary` or `danger`. */
export type RadioTone = Tone;
/** A value of `size`: the radio and its text together, from `xs` to `3xl`. */
export type RadioSize = Size;

const SIZES: Record<
  RadioSize,
  { control: string; label: string; description: string }
> = {
  xs: { control: "size-3.5", label: "text-xs", description: "text-2xs" },
  sm: { control: "size-4", label: "text-sm", description: "text-xs" },
  md: { control: "size-4.5", label: "text-sm", description: "text-xs" },
  lg: { control: "size-5", label: "text-base", description: "text-sm" },
  xl: { control: "size-6", label: "text-lg", description: "text-base" },
  "2xl": { control: "size-7", label: "text-xl", description: "text-lg" },
  "3xl": { control: "size-8", label: "text-2xl", description: "text-xl" },
};

interface RadioGroupContextValue {
  name?: string;
  tone: RadioTone;
  size: RadioSize;
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
}

const RadioGroupContext = createContext<RadioGroupContextValue>({
  tone: "primary",
  size: "md",
});

/** A value of `orientation`: the radios in a column, or in a row that wraps. */
export type RadioGroupOrientation = "vertical" | "horizontal";

/** RadioGroup's props, plus every `<fieldset>` attribute. */
export interface RadioGroupProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange"
> {
  /**
   * The question the radios answer, rendered as the fieldset's `<legend>`. Leave it out
   * only when `aria-label` or `aria-labelledby` names the group; an unnamed group is
   * announced as "group".
   */
  label?: ReactNode;
  /** A hint under the label. Screen readers read it on entering the group, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the group. */
  error?: ReactNode;
  /**
   * The `name` every radio in the group submits under. With no value, the group makes one,
   * so the radios still act as one set.
   */
  name?: string;
  /** The selected radio's `value`, to control the selection. Pair it with `onValueChange`. */
  value?: string;
  /** Called with a radio's `value` when the reader selects it, whether or not you pass `value`. */
  onValueChange?: (value: string) => void;
  /** The color of the selected radio's dot, for every radio in the group. */
  tone?: RadioTone;
  /** Sets the radios and the text size together, for every radio in the group. */
  size?: RadioSize;
  /** Lays the radios out in a column, or in a row that wraps. */
  orientation?: RadioGroupOrientation;
  /**
   * Requires a choice before the form submits, and shows an asterisk after the label.
   * HTML has no required fieldset, so it sets `required` on every radio in the group.
   */
  required?: boolean;
}

/** A `<fieldset>` that holds a set of Radios, names them with its `<legend>` and gives them one `name`, tone and size. */
export function RadioGroup({
  label,
  description,
  error,
  name,
  value,
  onValueChange,
  tone = "primary",
  size = "md",
  orientation = "vertical",
  disabled,
  required,
  className,
  children,
  "aria-describedby": consumerDescribedBy,
  ...props
}: RadioGroupProps) {
  const autoName = useId();
  const groupId = useId();
  const descriptionId = `${groupId}-description`;
  const errorId = `${groupId}-error`;
  const sizes = SIZES[size];

  /* Merge, never replace, as on every field: a screen reader reads these on entering
     the group, so the rule and the error reach the radios the way a label's do. */
  /* Two steps: the React Compiler can't yet compile conditionals inside an `||`. */
  const describedByIds = [
    consumerDescribedBy,
    description ? descriptionId : undefined,
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  const describedBy = describedByIds || undefined;

  return (
    <fieldset
      /* The fieldset that holds the radios. */
      data-slot="radio-group"
      disabled={disabled}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      className={cn("min-w-0", className)}
      {...props}
    >
      {label && (
        <legend
          /* The group's label, its legend. */
          data-slot="radio-group-label"
          className={cn("mb-2 font-medium text-text", sizes.label)}
        >
          {label}
          {/* Visual echo only; `required` on the inputs is what gets announced. */}
          {required && (
            <span aria-hidden="true" className="text-danger">
              {" "}
              *
            </span>
          )}
        </legend>
      )}
      {description && (
        <span
          /* The hint under the group's label. */
          data-slot="radio-group-description"
          id={descriptionId}
          className={cn("mb-2 block text-muted", sizes.description)}
        >
          {description}
        </span>
      )}
      {error && (
        <span
          /* The group's error message under the hint. */
          data-slot="radio-group-error"
          id={errorId}
          /* An error that appears after submit must announce itself. */
          role="alert"
          className={cn("mb-2 block text-danger-text", sizes.description)}
        >
          {error}
        </span>
      )}
      <RadioGroupContext
        value={{
          name: name ?? autoName,
          tone,
          size,
          value,
          onValueChange,
          disabled,
          required,
        }}
      >
        <div
          className={cn(
            "flex gap-3",
            orientation === "vertical"
              ? "flex-col"
              : "flex-row flex-wrap gap-x-6",
          )}
        >
          {children}
        </div>
      </RadioGroupContext>
    </fieldset>
  );
}

/** The props Radio takes besides its name, plus every `<input>` attribute except `size` and `type`. */
export interface RadioBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "aria-label"
> {
  /** A hint under the label. Screen readers read it with the radio, through `aria-describedby`. It shows only with a visible `label`. */
  description?: ReactNode;
  /**
   * The color of this radio's dot when it's selected, in place of the group's.
   * @default RadioGroup's tone, or "primary"
   */
  tone?: RadioTone;
  /**
   * Sets this radio and its text size, in place of the group's.
   * @default RadioGroup's size, or "md"
   */
  size?: RadioSize;
}

/**
 * Radio's props. Pass a visible `label` or an `aria-label`: the type refuses a radio
 * with neither, so every radio has an accessible name.
 */
export type RadioProps = RadioBaseProps &
  (
    | {
        /** The visible label beside the radio. Clicking it selects the radio. Required unless you pass `aria-label`. */
        label: ReactNode;
        /** The radio's accessible name when it has no visible label, such as a color swatch. */
        "aria-label"?: string;
      }
    | {
        /** The visible label beside the radio. Clicking it selects the radio. Required unless you pass `aria-label`. */
        label?: ReactNode;
        /** The radio's accessible name when it has no visible label, such as a color swatch. */
        "aria-label": string;
      }
  );

/** A native radio for one option in a RadioGroup, which gives it its `name`, tone, size and, when controlled, whether it's selected. */
export function Radio({
  label,
  description,
  tone,
  size,
  className,
  id,
  name,
  value,
  checked,
  onChange,
  disabled,
  "aria-describedby": consumerDescribedBy,
  ...props
}: RadioProps) {
  const group = useContext(RadioGroupContext);
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy =
    [consumerDescribedBy, label && description ? descriptionId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;
  const sizes = SIZES[size ?? group.size];
  const isControlled = group.value !== undefined && value !== undefined;

  const input = (
    <input
      /* The radio itself. */
      data-slot="radio"
      type="radio"
      id={inputId}
      name={name ?? group.name}
      value={value}
      checked={isControlled ? group.value === String(value) : checked}
      onChange={(event) => {
        onChange?.(event);
        if (event.target.checked && value !== undefined) {
          group.onValueChange?.(String(value));
        }
      }}
      disabled={disabled}
      /* The group marks every radio: one required radio requires the group. */
      required={props.required ?? group.required}
      /* Only when the description actually renders — it lives in the label branch. */
      aria-describedby={describedBy}
      className={cn(
        /* Nudged to sit on the label's first line; bare, it centers in its hit area. */
        label && "mt-0.5",
        sizes.control,
        ACCENT_TONES[tone ?? group.tone],
        !label && className,
      )}
      {...props}
    />
  );

  /* Bare, the box alone is the target: a label around it grows the hit area to 24px
     (2.5.8) and hands its clicks to the box. aria-label still names the control. */
  if (!label)
    return <label className={cn("inline-flex", TARGET_FLOOR)}>{input}</label>;

  /* Same clean-name pattern as Checkbox: the label wraps only the label text. */
  return (
    <span
      className={cn(
        "flex items-start gap-2.5",
        disabled && "cursor-not-allowed opacity-70",
        className,
      )}
    >
      {input}
      <span className="min-w-0">
        <label
          /* The visible label beside the radio. */
          data-slot="radio-label"
          htmlFor={inputId}
          className={cn(
            "block font-medium text-text",
            !disabled && "cursor-pointer",
            sizes.label,
          )}
        >
          {label}
        </label>
        {description && (
          <span
            /* The hint under the radio's label. */
            data-slot="radio-description"
            id={descriptionId}
            className={cn("block text-muted", sizes.description)}
          >
            {description}
          </span>
        )}
      </span>
    </span>
  );
}
