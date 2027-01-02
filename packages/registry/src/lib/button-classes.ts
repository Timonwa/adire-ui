import { cn } from "@/lib/utils/cn";
import {
  DISABLED,
  FOCUS_RING,
  LABEL_SURFACE_TONE_CLASSES,
  LABEL_TONE_CLASSES,
  RADIUS_CLASSES,
  TEXT_TONE_CLASSES,
  TINT_HOVER_TONE_CLASSES,
  TINT_TONE_CLASSES,
  type InteractiveVariant,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/* Button's look sits apart from Button, which is a client file, so a server component can call it. */

/** A value of `variant`: how much the button stands out, from `solid` down to `link`. */
export type ButtonVariant = InteractiveVariant;
/** A value of `tone`: the color family, such as `primary` or `danger`. */
export type ButtonTone = Tone;
/** A value of `size`: the height, padding, text size, and icon size together, from `xs` to `3xl`. */
export type ButtonSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type ButtonRadius = Radius;

/** The values of `justify`: where a full-width button puts its content. */
export const BUTTON_JUSTIFY = ["center", "start", "end", "between"] as const;
/** A value of `justify`: `center`, `start`, `end`, or `between` to push `start` and `end` to the edges. */
export type ButtonJustify = (typeof BUTTON_JUSTIFY)[number];

/* The shared looks, so a button matches a badge, a tag and a field in the same tone. */
const VARIANTS: Record<ButtonVariant, Record<ButtonTone, string>> = {
  solid: LABEL_TONE_CLASSES.solid,
  surface: LABEL_SURFACE_TONE_CLASSES,
  soft: LABEL_TONE_CLASSES.soft,
  outline: LABEL_TONE_CLASSES.outline,
  ghost: { ...TEXT_TONE_CLASSES, neutral: "text-muted" },
  link: TEXT_TONE_CLASSES,
};

/* A look with no fill of its own takes the tint under the pointer. */
const HOVER_FILL: Record<ButtonTone, string> = {
  primary: "hover:bg-accent-soft",
  secondary: "hover:bg-secondary-soft",
  neutral: "hover:bg-neutral-soft",
  success: "hover:bg-success-soft",
  warning: "hover:bg-warning-soft",
  danger: "hover:bg-danger-soft",
  info: "hover:bg-info-soft",
};

/* What pressing adds to each look: the hover, and the shadow that lifts the main action. */
const INTERACTION_CLASSES: Record<ButtonVariant, Record<ButtonTone, string>> = {
  solid: {
    primary: "shadow-cta hover:bg-accent-strong",
    secondary: "hover:bg-secondary-strong",
    neutral: "hover:bg-neutral-strong",
    success: "hover:bg-success-strong",
    warning: "hover:bg-warning-strong",
    danger: "hover:bg-danger-strong",
    info: "hover:bg-info-strong",
  },
  surface: TINT_HOVER_TONE_CLASSES,
  soft: TINT_HOVER_TONE_CLASSES,
  outline: HOVER_FILL,
  ghost: { ...HOVER_FILL, neutral: "hover:bg-neutral-soft hover:text-text" },
  link: {
    primary: "underline-offset-4 hover:underline",
    secondary: "underline-offset-4 hover:underline",
    neutral: "underline-offset-4 hover:underline",
    success: "underline-offset-4 hover:underline",
    warning: "underline-offset-4 hover:underline",
    danger: "underline-offset-4 hover:underline",
    info: "underline-offset-4 hover:underline",
  },
};

/* Each size carries its own icon size, as icon-button does: a leading icon is
   part of the control, not content a caller has to measure. Scaled against the
   label rather than the button's height, so the glyph sits with the text. */
const SIZES: Record<ButtonSize, string> = {
  xs: "h-7 gap-1 px-2.5 text-xs [&_svg]:size-3.5",
  sm: "h-8 gap-1.5 px-3 text-sm [&_svg]:size-4",
  md: "h-10 gap-2 px-4 text-sm [&_svg]:size-4",
  lg: "h-11 gap-2 px-5 text-base [&_svg]:size-5",
  xl: "h-12 gap-2.5 px-6 text-base [&_svg]:size-5",
  "2xl": "h-14 gap-3 px-8 text-lg [&_svg]:size-5",
  "3xl": "h-16 gap-3 px-10 text-xl [&_svg]:size-6",
};

const JUSTIFY_CLASSES: Record<ButtonJustify, string> = {
  center: "justify-center",
  start: "justify-start",
  end: "justify-end",
  between: "justify-between",
};

const BASE = `relative inline-flex items-center whitespace-nowrap font-semibold transition-colors ${FOCUS_RING} ${DISABLED}`;

/* A pressed toggle's fill: a tint keeps the shade it has under the pointer, a look with no
   fill takes one to sink into, and `solid` keeps its own, which the shadow darkens. */
const PRESSED_TINT: Record<ButtonTone, string> = {
  primary: "bg-accent-soft-hover",
  secondary: "bg-secondary-soft-hover",
  neutral: "bg-neutral-soft-hover",
  success: "bg-success-soft-hover",
  warning: "bg-warning-soft-hover",
  danger: "bg-danger-soft-hover",
  info: "bg-info-soft-hover",
};
const PRESSED_FILLS: Record<
  Exclude<ButtonVariant, "solid" | "link">,
  Record<ButtonTone, string>
> = {
  surface: PRESSED_TINT,
  soft: PRESSED_TINT,
  outline: TINT_TONE_CLASSES,
  ghost: TINT_TONE_CLASSES,
};
/* The edge of the hollow, for a look with no border of its own to show it. */
const PRESSED_EDGE = "border-current/60";

/* Forced colors drops the fill and draws every border, so a pressed toggle borrows the system selection. */
const PRESSED_FORCED_COLORS =
  "forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none forced-colors:focus-visible:outline-[CanvasText]";

/** The props that set how a Button looks, which `getButtonClasses` also takes. */
export interface ButtonStyleProps {
  /** How much the button stands out. Give the main action on a screen `solid`, and the actions beside it a quieter variant. */
  variant?: ButtonVariant;
  /**
   * The color family. Use `danger` for an action that deletes something. Without one, `getButtonClasses` uses `primary`.
   * @default The tone of a container that sets `ButtonToneContext`, such as Alert, or "primary"
   */
  tone?: ButtonTone;
  /** Sets the height, padding, text size, and icon size together. A field at the same `size` has the same height. */
  size?: ButtonSize;
  /** The corners, from `none` to `full`. The default is the step form fields use, so a button beside an input matches it. */
  radius?: ButtonRadius;
  /** Stretches the button to the width of its container. */
  fullWidth?: boolean;
  /**
   * Where the content sits, for a `fullWidth` button: `between` pushes `start` and `end` to the edges.
   * @default "center"
   */
  justify?: ButtonJustify;
  /** Classes added after the button's own, which win where they clash. */
  className?: string;
}

/** What `getButtonClasses` takes: Button's style props, and whether a toggle is pressed. */
export interface ButtonClassesOptions extends ButtonStyleProps {
  /** For a toggle, whether it's on, which makes it look pushed in. Leave it out for a button that isn't a toggle. The `link` variant ignores it. */
  pressed?: boolean;
}

/** Returns Button's classes as one string, for an element that can't be a Button, such as the label of a file input. Works in a server component. */
export function getButtonClasses({
  variant = "solid",
  tone = "primary",
  size = "md",
  radius = "md",
  fullWidth = false,
  justify = "center",
  pressed,
  className,
}: ButtonClassesOptions = {}): string {
  const isToggle = pressed !== undefined && variant !== "link";
  return cn(
    BASE,
    /* Under the look's own border, so a toggle keeps its width when it turns on. */
    isToggle && "border border-transparent",
    VARIANTS[variant][tone],
    INTERACTION_CLASSES[variant][tone],
    pressed &&
      variant !== "link" && [
        variant === "solid"
          ? "shadow-pressed-solid"
          : ["shadow-pressed", PRESSED_FILLS[variant][tone]],
        (variant === "soft" || variant === "ghost") && PRESSED_EDGE,
        PRESSED_FORCED_COLORS,
      ],
    SIZES[size],
    JUSTIFY_CLASSES[justify],
    RADIUS_CLASSES[radius],
    fullWidth && "w-full",
    /* Unavailable but still hoverable, so it mustn't light up as if it could be pressed. */
    (variant === "ghost" || variant === "outline") &&
      "aria-disabled:hover:bg-transparent",
    className,
  );
}

/**
 * A neutral ghost Button's color and hover, for an item that draws its own selected state,
 * such as a tab. `self` goes on the item, `inset` draws the fill on a `::before` you
 * place, and `peer` goes on the label of a hidden input marked `peer`. An unavailable or
 * chosen item doesn't change under the pointer.
 */
export const GHOST_ITEM_CLASSES = {
  self: "text-muted hover:not-disabled:not-aria-disabled:bg-neutral-soft hover:not-disabled:not-aria-disabled:text-text",
  inset:
    "relative isolate text-muted before:absolute before:-z-10 before:rounded-md before:transition-colors before:duration-fast hover:not-disabled:not-aria-disabled:before:bg-neutral-soft hover:not-disabled:not-aria-disabled:text-text",
  peer: "text-muted peer-not-checked:peer-enabled:hover:bg-neutral-soft peer-not-checked:peer-enabled:hover:text-text",
} as const;

/** What `getRowClasses` takes: the row's corners, and classes of your own. */
export type RowStyleProps = Pick<ButtonStyleProps, "radius" | "className">;

/**
 * Returns the classes for one row of a list, such as a menu's item or a tree's row. It has
 * a neutral ghost Button's hover, corners, and focus ring, and no padding or text size, which
 * you add with `className`.
 */
export function getRowClasses({
  radius = "md",
  className,
}: RowStyleProps = {}): string {
  return cn(
    "flex w-full items-center text-start text-text no-underline transition-colors",
    FOCUS_RING,
    INTERACTION_CLASSES.ghost.neutral,
    RADIUS_CLASSES[radius],
    className,
  );
}
