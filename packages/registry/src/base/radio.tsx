"use client";

import { createContext, use, useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { useMergedRefs } from "@/lib/utils/refs";
import { useCheckedAfterReset } from "@/lib/utils/state";
import {
  ACCENT_TONE_CLASSES,
  TARGET_FLOOR,
  type BrandTone,
  type Size,
  CHOICE_BOX_CLASSES,
  CHOICE_GROUP_INVALID,
  CHOICE_LABEL_CLASSES,
  GROUP_DESCRIPTION,
  GROUP_ERROR,
  LABEL_TEXT,
  TEXT_SMALL_CLASSES,
  CHOICE_DISABLED,
} from "@/lib/utils/scales";

/** A value of `tone`: the color of the selected radio's dot, `primary`, `secondary`, or `neutral`. */
export type RadioTone = BrandTone;
/** A value of `size`: the radio and its text together, from `xs` to `3xl`. */
export type RadioSize = Size;

const SIZES: Record<
  RadioSize,
  { control: string; label: string; description: string }
> = {
  xs: {
    control: CHOICE_BOX_CLASSES.xs,
    label: CHOICE_LABEL_CLASSES.xs,
    description: TEXT_SMALL_CLASSES.xs,
  },
  sm: {
    control: CHOICE_BOX_CLASSES.sm,
    label: CHOICE_LABEL_CLASSES.sm,
    description: TEXT_SMALL_CLASSES.sm,
  },
  md: {
    control: CHOICE_BOX_CLASSES.md,
    label: CHOICE_LABEL_CLASSES.md,
    description: TEXT_SMALL_CLASSES.md,
  },
  lg: {
    control: CHOICE_BOX_CLASSES.lg,
    label: CHOICE_LABEL_CLASSES.lg,
    description: TEXT_SMALL_CLASSES.lg,
  },
  xl: {
    control: CHOICE_BOX_CLASSES.xl,
    label: CHOICE_LABEL_CLASSES.xl,
    description: TEXT_SMALL_CLASSES.xl,
  },
  "2xl": {
    control: CHOICE_BOX_CLASSES["2xl"],
    label: CHOICE_LABEL_CLASSES["2xl"],
    description: TEXT_SMALL_CLASSES["2xl"],
  },
  "3xl": {
    control: CHOICE_BOX_CLASSES["3xl"],
    label: CHOICE_LABEL_CLASSES["3xl"],
    description: TEXT_SMALL_CLASSES["3xl"],
  },
};

/** The values of `labelPlacement`: the side of the radio the label sits on. */
export const RADIO_LABEL_PLACEMENTS = ["end", "start"] as const;
/** A value of `labelPlacement`: `end`, the label after the radio, or `start`, before it. */
export type RadioLabelPlacement = (typeof RADIO_LABEL_PLACEMENTS)[number];

interface RadioGroupContextValue {
  name?: string;
  tone: RadioTone;
  size: RadioSize;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  labelPlacement?: RadioLabelPlacement;
}

const RadioGroupContext = createContext<RadioGroupContextValue>({
  tone: "primary",
  size: "md",
});

/** The values of `orientation`: the radios in a column, or in a row that wraps. */
export const RADIO_GROUP_ORIENTATIONS = ["vertical", "horizontal"] as const;
/** A value of `orientation`: the radios in a column, or in a row that wraps. */
export type RadioGroupOrientation = (typeof RADIO_GROUP_ORIENTATIONS)[number];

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
  /** A description under the label. Screen readers read it on entering the group, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message above the radios. It sets `aria-invalid` on the group and outlines every radio. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /**
   * The `name` every radio in the group submits under. Without one, the group makes one up,
   * so the radios still act as one set.
   */
  name?: string;
  /** The selected radio's `value`, to control the selection. Pair it with `onValueChange`. */
  value?: string;
  /** The radio selected at first, when you don't control the selection with `value`. */
  defaultValue?: string;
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
  /**
   * Keeps the radios focusable and readable but stops the reader changing the selection.
   * The group takes the `radiogroup` role with `aria-readonly`, since a native radio ignores `readOnly`.
   */
  readOnly?: boolean;
  /**
   * The side of each radio its label sits on.
   * @default "end"
   */
  labelPlacement?: RadioLabelPlacement;
}

/** A `<fieldset>` that holds a set of Radios, names them with its `<legend>`, and gives them one `name`, tone, and size. */
export function RadioGroup({
  label,
  description,
  error,
  name,
  value,
  defaultValue,
  onValueChange,
  tone = "primary",
  size = "md",
  orientation = "vertical",
  disabled,
  required,
  readOnly = false,
  labelPlacement,
  className,
  children,
  "aria-describedby": consumerDescribedBy,
  ...props
}: RadioGroupProps) {
  const autoName = useId();
  const groupId = useId();
  const descriptionId = `${groupId}-description`;
  const errorId = `${groupId}-error`;
  /* `error={true}` marks the control invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const sizes = SIZES[size];

  /* Merge, never replace, as on every field: a screen reader reads these on entering
     the group, so the rule and the error reach the radios the way a label's do. */
  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  return (
    <fieldset
      /* The fieldset that holds the radios. It takes RadioGroup's `className`. */
      data-slot="radio-group"
      /* A fieldset is a group; aria-readonly needs the radiogroup role, which a fieldset allows. */
      role={readOnly ? "radiogroup" : undefined}
      aria-readonly={readOnly || undefined}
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
          className={cn(`${LABEL_TEXT} mb-2`, sizes.label)}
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
          /* The description under the group's label. */
          data-slot="radio-group-description"
          id={descriptionId}
          className={cn(`${GROUP_DESCRIPTION} block`, sizes.description)}
        >
          {description}
        </span>
      )}
      {errorText && (
        <span
          /* The group's error message under the description. */
          data-slot="radio-group-error"
          id={errorId}
          className={cn(`${GROUP_ERROR} block`, sizes.description)}
        >
          {errorText}
        </span>
      )}
      <RadioGroupContext
        value={{
          name: name ?? autoName,
          tone,
          size,
          value,
          defaultValue,
          onValueChange,
          disabled,
          required,
          readOnly,
          labelPlacement,
        }}
      >
        <div
          className={cn(
            "flex gap-3",
            orientation === "vertical"
              ? "flex-col"
              : "flex-row flex-wrap gap-x-6",
            error && CHOICE_GROUP_INVALID,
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
  /** A description under the label. Screen readers read it with the radio, through `aria-describedby`. It shows only with a visible `label`. */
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
  /**
   * The side of the radio its label sits on, in place of the group's.
   * @default RadioGroup's labelPlacement, or "end"
   */
  labelPlacement?: RadioLabelPlacement;
}

/**
 * Radio's props. Pass a visible `label`, an `aria-label`, or an `id` your own Label points at: the type
 * refuses a radio with none of them, so every radio has an accessible name.
 */
export type RadioProps = RadioBaseProps &
  (
    | {
        /** The visible label beside the radio. Clicking it selects the radio. Required unless you pass `aria-label` or name it with a Label of your own. */
        label: ReactNode;
        /** The radio's accessible name when it has no visible label, such as a step on a scale. */
        "aria-label"?: string;
      }
    | {
        /** The visible label beside the radio. Clicking it selects the radio. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The radio's accessible name when it has no visible label, such as a step on a scale. */
        "aria-label": string;
      }
    | {
        /** The visible label beside the radio. Clicking it selects the radio. Required unless you pass `aria-label` or name it with a Label of your own. */
        label?: ReactNode;
        /** The radio's accessible name when it has no visible label, such as a step on a scale. */
        "aria-label"?: string;
        /** The control's `id`, for a Label you place yourself to point at with `htmlFor`. */
        id: string;
      }
  );

/** A native radio for one option in a RadioGroup, which gives it its `name`, tone, and size, and holds the choice. */
export function Radio({
  label,
  description,
  tone,
  size,
  labelPlacement,
  className,
  id,
  name,
  value,
  checked,
  defaultChecked,
  onChange,
  onClick,
  disabled,
  "aria-describedby": consumerDescribedBy,
  ref,
  ...props
}: RadioProps) {
  const group = use(RadioGroupContext);
  /* A disabled fieldset disables the input; this dims the label with it. */
  const isDisabled = disabled ?? group.disabled;
  const placement = labelPlacement ?? group.labelPlacement ?? "end";
  const autoId = useId();
  const inputId = id ?? autoId;
  const descriptionId = `${inputId}-description`;
  /* Merge, never replace: a form library may pass its own describedby. */
  const describedBy = joinIds(
    consumerDescribedBy,
    label && description ? descriptionId : undefined,
  );
  const sizes = SIZES[size ?? group.size];
  const isControlled = group.value !== undefined && value !== undefined;
  const isChecked = isControlled ? group.value === String(value) : checked;
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRefs(inputRef, ref);
  useCheckedAfterReset(inputRef, isChecked);

  const input = (
    <input
      /* The native radio inside, which takes `ref` and every `<input>` prop. */
      data-slot="radio-input"
      ref={mergedRef}
      type="radio"
      id={inputId}
      name={name ?? group.name}
      value={value}
      checked={isChecked}
      defaultChecked={
        isControlled || checked !== undefined
          ? undefined
          : (defaultChecked ??
            (group.defaultValue !== undefined && value !== undefined
              ? group.defaultValue === String(value)
              : undefined))
      }
      onClick={(event) => {
        /* A prevented click puts the previous radio back, for the mouse, the label and the arrow keys. */
        if (group.readOnly) event.preventDefault();
        onClick?.(event);
      }}
      onChange={(event) => {
        /* React reports a change from the click even when it's prevented. */
        if (group.readOnly) return;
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
        ACCENT_TONE_CLASSES[tone ?? group.tone],
      )}
      {...props}
    />
  );

  /* Bare, the box alone is the target: a label around it grows the hit area to 24px
     (2.5.8) and hands its clicks to the box. aria-label still names the control. */
  if (!label)
    return (
      <label
        /* The radio with its label and description, or the radio alone. It takes Radio's `className`. */
        data-slot="radio"
        className={cn("inline-flex", TARGET_FLOOR, className)}
      >
        {input}
      </label>
    );

  /* Same clean-name pattern as Checkbox: the label wraps only the label text. */
  return (
    <span
      /* The radio with its label and description. It takes Radio's `className`. */
      data-slot="radio"
      className={cn(
        "flex items-start gap-2.5",
        /* Visual order only; one focusable inside, so the DOM order can stay radio-first. */
        placement === "start" && "flex-row-reverse justify-end",
        isDisabled && CHOICE_DISABLED,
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
            `${LABEL_TEXT} block`,
            !isDisabled && "cursor-pointer",
            sizes.label,
          )}
        >
          {label}
        </label>
        {description && (
          <span
            /* The description under the radio's label. */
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
