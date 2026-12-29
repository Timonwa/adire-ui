"use client";

import { useId, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { isRightToLeft } from "@/lib/utils/dom";
import {
  DISABLED,
  FOCUS_RING,
  PRESSED_MARK,
  RADIUS_CLASSES,
  TARGET_FLOOR,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";
import { useControllableState } from "@/lib/utils/state";

/** A value of `size`: each button's height, padding, text and icon size, from `xs` to `3xl`. */
export type ToggleGroupSize = Size;
/** A value of `tone`: the color of a pressed button. */
export type ToggleGroupTone = Tone;
/** A value of `radius`: each button's corners, from `none` to `full`. */
export type ToggleGroupRadius = Radius;
/** The values of `orientation`: the buttons in a row or a column. */
export const TOGGLE_GROUP_ORIENTATIONS = ["horizontal", "vertical"] as const;
/** A value of `orientation`: `horizontal` for a row, `vertical` for a column. It also sets which arrow keys move focus. */
export type ToggleGroupOrientation = (typeof TOGGLE_GROUP_ORIENTATIONS)[number];

/** One button in the group. */
export interface ToggleGroupOption {
  /** What the button submits and `onValueChange` reports. Unique within the group. */
  value: string;
  /** The button's text, which is also its accessible name, even when `hideOptionLabels` hides it. */
  label: ReactNode;
  /** An icon before the text, sized to match `size`. Give it `aria-hidden`, since the label names the button. */
  icon?: ReactNode;
  /** Keeps the button in the group but stops the reader pressing it. */
  disabled?: boolean;
}

/* Local: the pressed fill and text in each tone, read from `aria-pressed`. */
const PRESSED_TONES: Record<ToggleGroupTone, string> = {
  primary: "aria-pressed:bg-accent-soft aria-pressed:text-accent-text",
  secondary: "aria-pressed:bg-secondary-soft aria-pressed:text-secondary-text",
  neutral: "aria-pressed:bg-neutral-soft aria-pressed:text-heading",
  success: "aria-pressed:bg-success-soft aria-pressed:text-success-text",
  warning: "aria-pressed:bg-warning-soft aria-pressed:text-warning-text",
  danger: "aria-pressed:bg-danger-soft aria-pressed:text-danger-text",
  info: "aria-pressed:bg-info-soft aria-pressed:text-info-text",
};

/* Icons follow the text size, as Button's do. An icon-only button is square. */
const SIZES: Record<
  ToggleGroupSize,
  { button: string; square: string; label: string }
> = {
  xs: {
    button: "h-6 gap-1 px-2 text-xs [&_svg]:size-3",
    square: "w-6",
    label: "text-xs",
  },
  sm: {
    button: "h-7 gap-1.5 px-2.5 text-xs [&_svg]:size-3.5",
    square: "w-7",
    label: "text-xs",
  },
  md: {
    button: "h-9 gap-1.5 px-3 text-sm [&_svg]:size-4",
    square: "w-9",
    label: "text-sm",
  },
  lg: {
    button: "h-10 gap-2 px-3.5 text-sm [&_svg]:size-4",
    square: "w-10",
    label: "text-sm",
  },
  xl: {
    button: "h-11 gap-2 px-4 text-base [&_svg]:size-5",
    square: "w-11",
    label: "text-base",
  },
  "2xl": {
    button: "h-13 gap-2.5 px-5 text-lg [&_svg]:size-6",
    square: "w-13",
    label: "text-lg",
  },
  "3xl": {
    button: "h-15 gap-3 px-6 text-xl [&_svg]:size-7",
    square: "w-15",
    label: "text-xl",
  },
};

/** ToggleGroup's props, plus every `<div>` attribute. */
export interface ToggleGroupProps extends Omit<
  ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  /** The group's name, such as "Text style". Screen readers read it on entering the group; `showLabel` shows it too. */
  label: string;
  /** Shows `label` above the buttons. It's hidden by default, since a toolbar's buttons usually explain themselves. */
  showLabel?: boolean;
  /** The buttons, in order. */
  options: readonly ToggleGroupOption[];
  /**
   * Lets the reader press several buttons at once, such as bold and italic. Without it,
   * pressing a button lifts the one pressed before, and pressing the pressed one lifts it.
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
  /**
   * Shows each button as its icon alone. The label stays as the accessible name, and a
   * string label becomes the button's `title` tooltip. An option with no `icon` keeps its text.
   */
  hideOptionLabels?: boolean;
  /** The color of a pressed button. */
  tone?: ToggleGroupTone;
  /** Sets each button's height, padding, text and icon size together. */
  size?: ToggleGroupSize;
  /** Sets each button's corners. */
  radius?: ToggleGroupRadius;
  /**
   * Lays the buttons out in a row or a column. The arrow keys follow it: left and right
   * in a row, up and down in a column.
   * @default "horizontal"
   */
  orientation?: ToggleGroupOrientation;
  /** Turns off every button in the group. */
  disabled?: boolean;
}

/**
 * A row of toggle buttons that stay pressed, such as text styles or an alignment in an
 * editor's toolbar, with one value or several on. The group is one Tab stop, the arrow
 * keys move between its buttons, and each button reports its state with `aria-pressed`.
 */
export function ToggleGroup({
  label,
  showLabel = false,
  options,
  multiple = false,
  value,
  defaultValue = [],
  onValueChange,
  name,
  hideOptionLabels = false,
  tone = "primary",
  size = "md",
  radius = "md",
  orientation = "horizontal",
  disabled = false,
  className,
  ...props
}: ToggleGroupProps) {
  const labelId = `${useId()}-label`;
  const [pressedRaw, setPressed] = useControllableState(value, {
    defaultValue,
    onValueChange,
  });
  /* Without `multiple`, only one value can be pressed, whatever was passed in. */
  const pressed = multiple ? pressedRaw : pressedRaw.slice(0, 1);
  const vertical = orientation === "vertical";
  const sizes = SIZES[size];

  /* The button focused last, so Tab returns to it; until one is, the first pressed one. */
  const [focusedValue, setFocusedValue] = useState<string | null>(null);
  const enabled = options.filter((option) => !disabled && !option.disabled);
  const tabStop =
    enabled.find((option) => option.value === focusedValue)?.value ??
    enabled.find((option) => pressed.includes(option.value))?.value ??
    enabled[0]?.value;

  const press = (optionValue: string) => {
    const isOn = !pressed.includes(optionValue);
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

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    /* Horizontal arrows follow the reading order, so they swap in right-to-left. */
    const reversed = isRightToLeft(event.currentTarget);
    const keys = vertical
      ? { prev: "ArrowUp", next: "ArrowDown" }
      : reversed
        ? { prev: "ArrowRight", next: "ArrowLeft" }
        : { prev: "ArrowLeft", next: "ArrowRight" };
    if (![keys.prev, keys.next, "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    /* Read from the DOM so the order matches the screen; disabled buttons are skipped. */
    const buttons = Array.from(
      event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
        '[data-slot="toggle-group-item"]:not([disabled])',
      ) ?? [],
    );
    if (buttons.length === 0) return;
    const from = buttons.indexOf(event.currentTarget);
    let index: number;
    if (event.key === "Home") index = 0;
    else if (event.key === "End") index = buttons.length - 1;
    /* Wraps, as a toolbar's arrows do. */
    else if (event.key === keys.next) index = (from + 1) % buttons.length;
    else index = (from - 1 + buttons.length) % buttons.length;
    buttons[index]?.focus();
  };

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      /* The group holding the label and the buttons. It takes `className`. */
      data-slot="toggle-group"
      className={cn("inline-flex flex-col gap-1.5", className)}
      {...props}
    >
      <span
        id={labelId}
        /* The group's name, hidden unless `showLabel`. */
        data-slot="toggle-group-label"
        className={cn(
          showLabel ? cn("font-medium text-text", sizes.label) : "sr-only",
        )}
      >
        {label}
      </span>
      <div
        /* The row or column of buttons. */
        data-slot="toggle-group-items"
        className={cn("inline-flex gap-0.5", vertical && "flex-col")}
      >
        {options.map((option) => {
          const isPressed = pressed.includes(option.value);
          /* Without an icon, hiding the text would leave the button blank. */
          const iconOnly = hideOptionLabels && Boolean(option.icon);
          return (
            <button
              key={option.value}
              type="button"
              /* One toggle button in the group. */
              data-slot="toggle-group-item"
              aria-pressed={isPressed}
              disabled={disabled || option.disabled}
              /* Roving tabindex: one stop for the whole group, then arrows. */
              tabIndex={option.value === tabStop ? 0 : -1}
              title={
                iconOnly && typeof option.label === "string"
                  ? option.label
                  : undefined
              }
              onClick={() => press(option.value)}
              onFocus={() => setFocusedValue(option.value)}
              onKeyDown={onKeyDown}
              className={cn(
                "relative inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium text-nav-item transition-colors duration-fast",
                "hover:bg-neutral-soft-hover hover:text-nav-item-hover",
                PRESSED_MARK,
                /* forced-colors drops the tone; borrow the system selection, and keep the
                   ring a system color of its own. */
                "aria-pressed:forced-colors:bg-[Highlight] aria-pressed:forced-colors:text-[HighlightText] aria-pressed:forced-colors:forced-color-adjust-none forced-colors:focus-visible:outline-[CanvasText]",
                TARGET_FLOOR,
                FOCUS_RING,
                DISABLED,
                PRESSED_TONES[tone],
                RADIUS_CLASSES[radius],
                sizes.button,
                iconOnly && cn("px-0", sizes.square),
              )}
            >
              {option.icon}
              {iconOnly ? (
                <span className="sr-only">{option.label}</span>
              ) : (
                option.label
              )}
            </button>
          );
        })}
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
