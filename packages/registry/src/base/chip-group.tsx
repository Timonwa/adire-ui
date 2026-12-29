"use client";

import { useId } from "react";
import type { ComponentProps, ReactNode } from "react";
import {
  Chip,
  type ChipRadius,
  type ChipSize,
  type ChipTone,
  type ChipVariant,
} from "@/ui/base/chip";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";

/** A value of `size`: the chips and the label together, from `xs` to `3xl`. */
export type ChipGroupSize = ChipSize;
/** A value of `tone`: the color of a pressed chip. */
export type ChipGroupTone = ChipTone;
/** A value of `variant`: how a chip looks while it isn't pressed. */
export type ChipGroupVariant = ChipVariant;
/** A value of `radius`: the chips' corners. */
export type ChipGroupRadius = ChipRadius;

/** One chip in the group. */
export interface ChipGroupOption {
  /** What the chip submits and `onValueChange` reports. Unique within the group. */
  value: string;
  /** The chip's text. */
  label: ReactNode;
  /** An icon before the text. Give it `aria-hidden`, since the text names the chip. */
  start?: ReactNode;
  /** Keeps the chip in the group but stops the reader pressing it. */
  disabled?: boolean;
}

/* The group label's size on the chips' ladder. */
const LABEL_TEXT: Record<ChipGroupSize, string> = {
  xs: "text-xs",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
  xl: "text-base",
  "2xl": "text-lg",
  "3xl": "text-xl",
};

/** ChipGroup's props, plus every `<div>` attribute. */
export interface ChipGroupProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  /** The group's name, shown above the chips, such as "Dye". It names the group for screen readers too. */
  label: string;
  /** Hides `label` from view but keeps it as the group's name, for chips a heading nearby already names. */
  hideLabel?: boolean;
  /** The chips, in order. */
  options: readonly ChipGroupOption[];
  /**
   * Lets the reader press several chips at once. Without it, pressing a chip lifts the
   * one pressed before, and pressing the pressed chip lifts it.
   * @default false
   */
  multiple?: boolean;
  /** The pressed values, to control the group. Pair it with `onValueChange`. Only the first counts without `multiple`. */
  value?: string[];
  /**
   * The values pressed at first, when you don't pass `value`.
   * @default []
   */
  defaultValue?: string[];
  /** Called with the new list of pressed values, in the options' order, whether or not you pass `value`. */
  onValueChange?: (value: string[]) => void;
  /** Submits each pressed value with a form under this name, through hidden inputs. */
  name?: string;
  /** How every chip looks while it isn't pressed. */
  variant?: ChipGroupVariant;
  /** The color of a pressed chip, for every chip in the group. */
  tone?: ChipGroupTone;
  /** Sets the chips and the label size together. */
  size?: ChipGroupSize;
  /** Sets every chip's corners. */
  radius?: ChipGroupRadius;
  /** Turns off every chip in the group. */
  disabled?: boolean;
}

/**
 * A set of chips the reader presses to choose one value or several, such as filters over
 * a list. Each chip is a toggle button with `aria-pressed`, in a group named by `label`,
 * and the pressed values submit with a form through hidden inputs.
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
  tone,
  size = "md",
  radius,
  disabled = false,
  className,
  ...props
}: ChipGroupProps) {
  const labelId = `${useId()}-label`;
  const [pressedRaw, setPressed] = useControllableState(value, {
    defaultValue,
    onValueChange,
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
        id={labelId}
        /* The group's name above the chips. */
        data-slot="chip-group-label"
        className={cn(
          "font-medium text-text",
          LABEL_TEXT[size],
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
            tone={tone}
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
