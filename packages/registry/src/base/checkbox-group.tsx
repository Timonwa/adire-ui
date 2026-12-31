"use client";

import { useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Checkbox } from "@/ui/base/checkbox";
import { cn } from "@/lib/utils/cn";
import { joinIds } from "@/lib/utils/dom";
import { useControllableState } from "@/lib/utils/state";
import type { BrandTone, Size } from "@/lib/utils/scales";
import {
  CHOICE_LABEL_CLASSES,
  GROUP_DESCRIPTION,
  CHOICE_GROUP_INVALID,
  GROUP_ERROR,
  LABEL_TEXT,
  TEXT_SMALL_CLASSES,
} from "@/lib/utils/scales";

/** A value of `size`: the checkboxes and the text together, from `xs` to `3xl`. */
export type CheckboxGroupSize = Size;
/** A value of `tone`: the color of a ticked box, for every box in the group. */
export type CheckboxGroupTone = BrandTone;
/** The values `orientation` takes: a column, or a row that wraps. */
export const CHECKBOX_GROUP_ORIENTATIONS = ["vertical", "horizontal"] as const;
/** A value of `orientation`: how the checkboxes are laid out. */
export type CheckboxGroupOrientation =
  (typeof CHECKBOX_GROUP_ORIENTATIONS)[number];

/** One checkbox in the group. */
export interface CheckboxGroupOption {
  /** What the checkbox submits and `onValueChange` reports. Unique within the group. */
  value: string;
  /** The checkbox's label. */
  label: ReactNode;
  /** A second line under the label, saying what ticking it means. */
  description?: ReactNode;
  /** Keeps the checkbox in the group but stops the reader ticking it. */
  disabled?: boolean;
}

/* The legend and helper sizes on the same ladder as the boxes. */
const TEXT: Record<CheckboxGroupSize, { label: string; helper: string }> = {
  xs: { label: CHOICE_LABEL_CLASSES.xs, helper: TEXT_SMALL_CLASSES.xs },
  sm: { label: CHOICE_LABEL_CLASSES.sm, helper: TEXT_SMALL_CLASSES.sm },
  md: { label: CHOICE_LABEL_CLASSES.md, helper: TEXT_SMALL_CLASSES.md },
  lg: { label: CHOICE_LABEL_CLASSES.lg, helper: TEXT_SMALL_CLASSES.lg },
  xl: { label: CHOICE_LABEL_CLASSES.xl, helper: TEXT_SMALL_CLASSES.xl },
  "2xl": {
    label: CHOICE_LABEL_CLASSES["2xl"],
    helper: TEXT_SMALL_CLASSES["2xl"],
  },
  "3xl": {
    label: CHOICE_LABEL_CLASSES["3xl"],
    helper: TEXT_SMALL_CLASSES["3xl"],
  },
};

/** CheckboxGroup's props, plus every `<fieldset>` attribute. */
export interface CheckboxGroupProps extends Omit<
  ComponentProps<"fieldset">,
  "onChange" | "defaultValue"
> {
  /** The question the checkboxes answer, rendered as the fieldset's `<legend>`, such as "Dyes". */
  label: ReactNode;
  /** The checkboxes, in order. */
  options: readonly CheckboxGroupOption[];
  /** The ticked values, to control the group. Pair it with `onValueChange`. */
  value?: string[];
  /**
   * The values ticked at first, when you don't pass `value`.
   * @default []
   */
  defaultValue?: string[];
  /** Called with the new list of ticked values, in the options' order, whether or not you pass `value`. */
  onValueChange?: (value: string[]) => void;
  /** A description under the label. Screen readers read it on entering the group, through `aria-describedby`. */
  description?: ReactNode;
  /** An error message under the description. It sets `aria-invalid` on the group. Pass `true` to mark it invalid with no message. */
  error?: ReactNode;
  /** The `name` every checkbox submits its value under, so a form reads them with `FormData.getAll(name)`. */
  name?: string;
  /**
   * Adds a box above the options that ticks or clears every one, and shows a mixed state
   * while only some are ticked, such as "All dyes". Disabled options keep their state.
   */
  selectAllLabel?: string;
  /** The color of a ticked box, for every box in the group. */
  tone?: CheckboxGroupTone;
  /** Sets the boxes and the text size together. */
  size?: CheckboxGroupSize;
  /**
   * Lays the checkboxes out in a column, or in a row that wraps.
   * @default "vertical"
   */
  orientation?: CheckboxGroupOrientation;
}

/**
 * A set of checkboxes that answer one question together, in a `<fieldset>` with its
 * `<legend>`, reporting the ticked values as one list. An optional box above them ticks or
 * clears them all and shows a mixed state while only some are ticked.
 */
export function CheckboxGroup({
  label,
  options,
  value,
  defaultValue = [],
  onValueChange,
  description,
  error,
  name,
  selectAllLabel,
  tone = "primary",
  size = "md",
  orientation = "vertical",
  disabled,
  className,
  "aria-describedby": consumerDescribedBy,
  ...props
}: CheckboxGroupProps) {
  const labelRef = useRef<HTMLLegendElement>(null);
  const id = useId();
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  /* `error={true}` marks the group invalid with no message to show or point at. */
  const errorText = error === true ? undefined : error;
  const [ticked, setTicked] = useControllableState(value, {
    defaultValue,
    onValueChange,
    resetWith: labelRef,
  });
  const text = TEXT[size];

  /* Reported in the options' order, whatever order the reader ticked them in. */
  const report = (next: Set<string>) =>
    setTicked(options.map((option) => option.value).filter((v) => next.has(v)));

  const toggle = (optionValue: string, isOn: boolean) => {
    const next = new Set(ticked);
    if (isOn) next.add(optionValue);
    else next.delete(optionValue);
    report(next);
  };

  /* Select-all moves only the boxes the reader may change; a disabled one keeps its state. */
  const changeable = options.filter((option) => !option.disabled);
  const allOn =
    changeable.length > 0 && changeable.every((o) => ticked.includes(o.value));
  const someOn = changeable.some((option) => ticked.includes(option.value));
  const toggleAll = () => {
    const next = new Set(ticked);
    for (const option of changeable) {
      if (allOn) next.delete(option.value);
      else next.add(option.value);
    }
    report(next);
  };

  const describedBy = joinIds(
    consumerDescribedBy,
    description ? descriptionId : undefined,
    errorText ? errorId : undefined,
  );

  return (
    <fieldset
      /* The fieldset that holds the checkboxes. It takes `className`. */
      data-slot="checkbox-group"
      disabled={disabled}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      className={cn("min-w-0", className)}
      {...props}
    >
      <legend
        ref={labelRef}
        /* The group's label, its legend. */
        data-slot="checkbox-group-label"
        className={cn(`${LABEL_TEXT} mb-2`, text.label)}
      >
        {label}
      </legend>
      {description && (
        <span
          /* The description under the group's label. */
          data-slot="checkbox-group-description"
          id={descriptionId}
          className={cn(`${GROUP_DESCRIPTION} block`, text.helper)}
        >
          {description}
        </span>
      )}
      {errorText && (
        <span
          /* The group's error message under the description. */
          data-slot="checkbox-group-error"
          id={errorId}
          className={cn(`${GROUP_ERROR} block`, text.helper)}
        >
          {errorText}
        </span>
      )}
      {selectAllLabel && (
        <div
          /* The box above the options that ticks or clears them all. */
          data-slot="checkbox-group-all"
          className="mb-2 border-b border-border pb-2"
        >
          <Checkbox
            label={selectAllLabel}
            tone={tone}
            size={size}
            checked={allOn}
            indeterminate={!allOn && someOn}
            disabled={changeable.length === 0}
            onChange={toggleAll}
          />
        </div>
      )}
      <div
        /* The box that lays out the checkboxes. */
        data-slot="checkbox-group-options"
        className={cn(
          "flex gap-2",
          orientation === "horizontal"
            ? "flex-row flex-wrap gap-x-5"
            : "flex-col",
          error && CHOICE_GROUP_INVALID,
        )}
      >
        {options.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            description={option.description}
            name={name}
            value={option.value}
            tone={tone}
            size={size}
            disabled={option.disabled}
            checked={ticked.includes(option.value)}
            onChange={(event) => toggle(option.value, event.target.checked)}
          />
        ))}
      </div>
    </fieldset>
  );
}
