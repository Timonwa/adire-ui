"use client";

import { useId, useRef } from "react";
import type { ComponentProps, ReactNode } from "react";
import {
  Chip,
  type ChipRadius,
  type ChipSize,
  type ChipVariant,
} from "@/ui/base/chip";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";
import { LABEL_TEXT, TEXT_DENSE_CLASSES } from "@/lib/utils/scales";

/** A value of `size`: the chips and the label together, from `xs` to `3xl`. */
export type ChipGroupSize = ChipSize;
/** A value of `variant`: how each chip looks while it isn't selected. */
export type ChipGroupVariant = ChipVariant;
/** A value of `radius`: the chips' corners. */
export type ChipGroupRadius = ChipRadius;

/** One chip in the group. */
export interface ChipGroupOption {
  /** What the chip submits and `onValueChange` reports. Unique within the group. */
  value: string;
  /** The chip's text. */
  label: ReactNode;
  /** An icon before the text, sized to match `size`. Add `aria-hidden` to it, since the text names the chip. */
  start?: ReactNode;
  /** Shows the chip, dimmed, but stops the reader from pressing it. */
  disabled?: boolean;
}

/** ChipGroup's props, plus every `<div>` attribute. */
export interface ChipGroupProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  /** The group's name, shown above the chips, such as "Pattern". It also names the group for screen readers. */
  label: string;
  /** Hides `label` from view but keeps it as the group's name, for chips a heading nearby already names. */
  hideLabel?: boolean;
  /** The chips, in order. */
  options: readonly ChipGroupOption[];
  /**
   * Lets the reader select several chips at once. Without it, selecting a chip clears the
   * one before, and pressing the selected chip clears it.
   * @default false
   */
  multiple?: boolean;
  /** The selected values, when you keep them in your own state. Update them from `onValueChange`. Without `multiple`, only the first one counts. */
  value?: string[];
  /**
   * The values selected at first, when you don't pass `value`.
   * @default []
   */
  defaultValue?: string[];
  /** Called with the new list of selected values, whether or not you pass `value`. With `multiple`, they're in the order of `options`. */
  onValueChange?: (value: string[]) => void;
  /** The name each selected value is submitted under in a form. Without it, the group submits nothing. */
  name?: string;
  /**
   * How every chip looks while it isn't selected: `outline` draws a border, and `soft`
   * fills it with a gray tint.
   * @default "outline"
   */
  variant?: ChipGroupVariant;
  /** Sets the size of the chips and the label together. */
  size?: ChipGroupSize;
  /**
   * Sets every chip's corners. `full` makes them pills.
   * @default "lg"
   */
  radius?: ChipGroupRadius;
  /** Turns off every chip in the group. */
  disabled?: boolean;
}

/**
 * A set of chips the reader presses to choose one value or several, such as filters over
 * a list. Each chip is a toggle button with `aria-pressed`, in a group named by `label`,
 * and with `name`, the selected values submit with a form.
 */
export function ChipGroup({
  label,
  hideLabel = false,
  options,
  multiple = false,
  value,
  defaultValue = [],
  onValueChange,
  name,
  variant,
  size = "md",
  radius,
  disabled = false,
  className,
  ...props
}: ChipGroupProps) {
  const labelRef = useRef<HTMLSpanElement>(null);
  const labelId = `${useId()}-label`;
  const [pressedRaw, setPressed] = useControllableState(value, {
    defaultValue,
    onValueChange,
    resetWith: labelRef,
  });
  /* Without `multiple`, only one value can be pressed, whatever was passed in. */
  const pressed = multiple ? pressedRaw : pressedRaw.slice(0, 1);

  const press = (optionValue: string, isOn: boolean) => {
    if (!multiple) {
      setPressed(isOn ? [optionValue] : []);
      return;
    }
    const next = new Set(pressed);
    if (isOn) next.add(optionValue);
    else next.delete(optionValue);
    /* Reported in the options' order, whatever order the reader pressed them in. */
    setPressed(
      options.map((option) => option.value).filter((v) => next.has(v)),
    );
  };

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      /* The group holding the label and the chips. It takes `className`. */
      data-slot="chip-group"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      <span
        ref={labelRef}
        id={labelId}
        /* The group's name above the chips. */
        data-slot="chip-group-label"
        className={cn(
          LABEL_TEXT,
          TEXT_DENSE_CLASSES[size],
          hideLabel && "sr-only",
        )}
      >
        {label}
      </span>
      <div
        /* The row of chips, which wraps. */
        data-slot="chip-group-options"
        className="flex flex-wrap gap-2"
      >
        {options.map((option) => (
          <Chip
            key={option.value}
            variant={variant}
            size={size}
            radius={radius}
            start={option.start}
            disabled={disabled || option.disabled}
            selected={pressed.includes(option.value)}
            onSelectedChange={(isOn) => press(option.value, isOn)}
          >
            {option.label}
          </Chip>
        ))}
      </div>
      {name !== undefined &&
        pressed.map((pressedValue) => (
          <input
            key={pressedValue}
            type="hidden"
            name={name}
            value={pressedValue}
          />
        ))}
    </div>
  );
}
