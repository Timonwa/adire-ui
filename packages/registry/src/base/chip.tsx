"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useControllableState } from "@/lib/utils/state";
import {
  DISABLED,
  FOCUS_RING,
  RADIUS_CLASSES,
  TARGET_FLOOR,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** A value of `tone`: the color family a selected chip shows. */
export type ChipTone = Tone;
/** A value of `size`: the height, padding, text size and icon size together, from `xs` to `3xl`. */
export type ChipSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type ChipRadius = Radius;

/** The values of `variant`: how an unselected chip is painted. */
export const CHIP_VARIANTS = ["outline", "soft"] as const;
/** A value of `variant`: `outline`, a border, or `soft`, a gray tint. A selected chip takes its tone either way. */
export type ChipVariant = (typeof CHIP_VARIANTS)[number];

const IDLE_CLASSES: Record<ChipVariant, string> = {
  outline:
    "border-border text-nav-item hover:border-border-strong hover:text-nav-item-hover",
  soft: "border-transparent bg-neutral-soft text-text hover:bg-neutral-soft-hover",
};

/* Local: a chip's tone paints a pressed state — border, fill and text at once —
   which is not any of the three passive patterns. */
const SELECTED_TONES: Record<ChipTone, string> = {
  primary: "border-accent bg-accent-soft text-accent-text",
  secondary: "border-secondary bg-secondary-soft text-secondary-text",
  neutral: "border-border-strong bg-neutral-soft text-text",
  success: "border-success bg-success-soft text-success-text",
  warning: "border-warning-border bg-warning-soft text-warning-text",
  danger: "border-danger bg-danger-soft text-danger-text",
  info: "border-info bg-info-soft text-info-text",
};

/* Icons follow the text size, as Button's do. */
const SIZES: Record<ChipSize, string> = {
  xs: "h-6 gap-1 px-2 text-xs [&_svg]:size-3",
  sm: "h-7 gap-1.5 px-2.5 text-xs [&_svg]:size-3",
  md: "h-8 gap-1.5 px-3 text-sm [&_svg]:size-3.5",
  lg: "h-9 gap-2 px-3.5 text-sm [&_svg]:size-3.5",
  xl: "h-10 gap-2 px-4 text-base [&_svg]:size-4",
  "2xl": "h-11 gap-2.5 px-5 text-base [&_svg]:size-4",
  "3xl": "h-12 gap-3 px-6 text-lg [&_svg]:size-4.5",
};

/** Chip's props. Every other `<button>` prop passes through, such as `onClick` and `disabled`. */
export interface ChipProps extends ComponentProps<"button"> {
  /** The chip's text, which is also its accessible name, so it's required. */
  children: ReactNode;
  /** Whether the chip is pressed, to control it. Pair it with `onSelectedChange`. A pressed chip shows a check mark and the tone's colors, and sets `aria-pressed`. */
  selected?: boolean;
  /** Whether the chip starts pressed, when you don't control it with `selected`. */
  defaultSelected?: boolean;
  /** Called with the new state when the chip is pressed, whether or not you pass `selected`. */
  onSelectedChange?: (selected: boolean) => void;
  /**
   * How the chip is painted while it isn't pressed.
   * @default "outline"
   */
  variant?: ChipVariant;
  /** An icon before the text, sized to match `size`. Add `aria-hidden` to it, since the text names the chip. */
  start?: ReactNode;
  /** The color family a selected chip shows. An unselected chip stays gray in every tone. */
  tone?: ChipTone;
  /** Sets the height, padding, text size and icon size together. */
  size?: ChipSize;
  /** Sets the corners. */
  radius?: ChipRadius;
}

/**
 * A button that toggles on and off, such as a filter above a list. It keeps its own state,
 * or follows `selected` when you pass it. For a label that isn't pressed, use Tag or Badge.
 */
export function Chip({
  selected: selectedProp,
  defaultSelected = false,
  onSelectedChange,
  variant = "outline",
  start,
  onClick,
  tone = "primary",
  size = "md",
  radius = "lg",
  className,
  type = "button",
  children,
  ...props
}: ChipProps) {
  const [selected, setSelected] = useControllableState(selectedProp, {
    defaultValue: defaultSelected,
    onValueChange: onSelectedChange,
  });
  const isSelected = Boolean(selected);
  return (
    <button
      /* The chip's button. */
      data-slot="chip"
      type={type}
      aria-pressed={isSelected}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setSelected(!isSelected);
      }}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap border font-medium transition-colors",
        /* xs is 21px tall on Compact; the floor holds the hit area at 24px (2.5.8). */
        TARGET_FLOOR,
        /* forced-colors drops the tone's fill; borrow the system selection. Without
           forced-color-adjust: none the browser paints a Canvas backplate behind the
           HighlightText words, and they vanish. */
        "aria-pressed:forced-colors:border-[Highlight] aria-pressed:forced-colors:bg-[Highlight] aria-pressed:forced-colors:text-[HighlightText] aria-pressed:forced-colors:forced-color-adjust-none forced-colors:focus-visible:outline-[CanvasText]",
        FOCUS_RING,
        DISABLED,
        RADIUS_CLASSES[radius],
        SIZES[size],
        isSelected ? SELECTED_TONES[tone] : IDLE_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {/* The state in a shape as well as a tint, so it never rests on color alone (1.4.1). */}
      {isSelected && (
        <svg
          /* The check mark a selected chip shows before its text. */
          data-slot="chip-check"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      )}
      {start}
      {children}
    </button>
  );
}
