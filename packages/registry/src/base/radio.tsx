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

export type RadioTone = Tone;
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

export type RadioGroupOrientation = "vertical" | "horizontal";

export interface RadioGroupProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange"
> {
  /**
   * Group caption — rendered as the fieldset's legend. Omit it only when the
   * group is named another way (aria-label / aria-labelledby); an unnamed
   * radio group is announced as just "group".
   */
  label?: ReactNode;
  /** Muted line under the legend, wired to the group through aria-describedby. */
  description?: ReactNode;
  /** Reads below the description, and marks the group invalid. */
  error?: ReactNode;
  /** Shared input name; auto-generated when omitted. */
  name?: string;
  /** Controlled selection — pairs with onValueChange. */
  value?: string;
  onValueChange?: (value: string) => void;
  tone?: RadioTone;
  size?: RadioSize;
  orientation?: RadioGroupOrientation;
  /**
   * Marks the group and every radio in it. HTML has no required fieldset, so this
   * reaches the inputs — where one required radio makes the whole group required.
   */
  required?: boolean;
}

/** Fieldset-semantic radio set — the legend names the group for everyone. */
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
      data-slot="radio-group"
      disabled={disabled}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      className={cn("min-w-0", className)}
      {...props}
    >
      {label && (
        <legend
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
          data-slot="radio-group-description"
          id={descriptionId}
          className={cn("mb-2 block text-muted", sizes.description)}
        >
          {description}
        </span>
      )}
      {error && (
        <span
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

export interface RadioBaseProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "aria-label"
> {
  /** Muted helper line under the label, wired via aria-describedby. */
  description?: ReactNode;
  tone?: RadioTone;
  size?: RadioSize;
}

/**
 * Carries either a visible `label` or an explicit `aria-label` — the type
 * refuses a nameless control.
 */
export type RadioProps = RadioBaseProps &
  (
    | { label: ReactNode; "aria-label"?: string }
    | { label?: ReactNode; "aria-label": string }
  );

/** One option — inherits name/tone/size/selection from its RadioGroup. */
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
