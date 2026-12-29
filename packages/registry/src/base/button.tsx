"use client";

import {
  createContext,
  use,
  type ComponentProps,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";
import {
  DISABLED,
  FOCUS_RING,
  PRESSED_MARK,
  RADIUS_CLASSES,
  type Radius,
  type Size,
  type Tone,
  INTERACTIVE_VARIANTS,
  type InteractiveVariant,
} from "@/lib/utils/scales";
import { Link } from "@/ui/base/link";
import { Spinner } from "@/ui/base/spinner";

export { INTERACTIVE_VARIANTS };

/** A value of `variant`: how much the button stands out, from `solid` down to `link`. */
export type ButtonVariant = InteractiveVariant;
/** A value of `tone`: the color family, such as `primary` or `danger`. */
export type ButtonTone = Tone;
/** A value of `size`: the height, padding, text size and icon size together, from `xs` to `3xl`. */
export type ButtonSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type ButtonRadius = Radius;

/** The values of `justify`: where a full-width button puts its content. */
export const BUTTON_JUSTIFY = ["center", "start", "end", "between"] as const;
/** A value of `justify`: `center`, `start`, `end`, or `between` to push `start` and `end` to the edges. */
export type ButtonJustify = (typeof BUTTON_JUSTIFY)[number];

/** The values of `loadingPlacement`: where the spinner shows while `loading`. */
export const BUTTON_LOADING_PLACEMENTS = ["start", "center"] as const;
/** A value of `loadingPlacement`: `start` in place of the `start` icon, or `center` over the hidden label. */
export type ButtonLoadingPlacement = (typeof BUTTON_LOADING_PLACEMENTS)[number];

/** The tone a container gives the Buttons inside it, as Alert does for its actions. A Button's own `tone` still wins. */
export const ButtonToneContext = createContext<ButtonTone | undefined>(
  undefined,
);

/* Local, and interactive: five variants each carrying hover and active states,
   which the passive matrices in scales have no business describing. */
const VARIANTS: Record<ButtonVariant, Record<ButtonTone, string>> = {
  solid: {
    primary: "bg-accent text-on-accent shadow-cta hover:bg-accent-strong",
    secondary: "bg-secondary text-on-secondary hover:bg-secondary-strong",
    neutral: "bg-neutral-tone text-on-neutral hover:bg-neutral-strong",
    success: "bg-success text-on-success hover:bg-success-strong",
    warning: "bg-warning text-on-warning hover:bg-warning-strong",
    danger: "bg-danger text-on-danger hover:bg-danger-strong",
    info: "bg-info text-on-info hover:bg-info-strong",
  },
  surface: {
    primary:
      "border border-accent bg-accent-soft text-accent-text hover:bg-accent-soft-hover",
    secondary:
      "border border-secondary bg-secondary-soft text-secondary-text hover:bg-secondary-soft-hover",
    neutral:
      "border border-border-strong bg-neutral-soft text-text hover:bg-neutral-soft-hover",
    success:
      "border border-success bg-success-soft text-success-text hover:bg-success-soft-hover",
    warning:
      "border border-warning-border bg-warning-soft text-warning-text hover:bg-warning-soft-hover",
    danger:
      "border border-danger bg-danger-soft text-danger-text hover:bg-danger-soft-hover",
    info: "border border-info bg-info-soft text-info-text hover:bg-info-soft-hover",
  },
  soft: {
    primary: "bg-accent-soft text-accent-text hover:bg-accent-soft-hover",
    secondary:
      "bg-secondary-soft text-secondary-text hover:bg-secondary-soft-hover",
    neutral: "bg-neutral-soft text-text hover:bg-neutral-soft-hover",
    success: "bg-success-soft text-success-text hover:bg-success-soft-hover",
    warning: "bg-warning-soft text-warning-text hover:bg-warning-soft-hover",
    danger: "bg-danger-soft text-danger-text hover:bg-danger-soft-hover",
    info: "bg-info-soft text-info-text hover:bg-info-soft-hover",
  },
  outline: {
    primary: "border border-accent text-accent-text hover:bg-accent-soft",
    secondary:
      "border border-secondary text-secondary-text hover:bg-secondary-soft",
    neutral: "border border-border-strong text-text hover:bg-neutral-soft",
    success: "border border-success text-success-text hover:bg-success-soft",
    warning:
      "border border-warning-border text-warning-text hover:bg-warning-soft",
    danger: "border border-danger text-danger-text hover:bg-danger-soft",
    info: "border border-info text-info-text hover:bg-info-soft",
  },
  ghost: {
    primary: "text-accent-text hover:bg-accent-soft",
    secondary: "text-secondary-text hover:bg-secondary-soft",
    neutral: "text-muted hover:bg-neutral-soft hover:text-text",
    success: "text-success-text hover:bg-success-soft",
    warning: "text-warning-text hover:bg-warning-soft",
    danger: "text-danger-text hover:bg-danger-soft",
    info: "text-info-text hover:bg-info-soft",
  },
  link: {
    primary: "text-accent-text underline-offset-4 hover:underline",
    secondary: "text-secondary-text underline-offset-4 hover:underline",
    neutral: "text-text underline-offset-4 hover:underline",
    success: "text-success-text underline-offset-4 hover:underline",
    warning: "text-warning-text underline-offset-4 hover:underline",
    danger: "text-danger-text underline-offset-4 hover:underline",
    info: "text-info-text underline-offset-4 hover:underline",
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

/* One step tighter than SIZES at the same text size, for a dense toolbar or table row. */
const COMPACT_SIZES: Record<ButtonSize, string> = {
  xs: "h-6 gap-1 px-1.5 text-xs [&_svg]:size-3.5",
  sm: "h-7 gap-1 px-2 text-sm [&_svg]:size-4",
  md: "h-8 gap-1.5 px-2.5 text-sm [&_svg]:size-4",
  lg: "h-10 gap-1.5 px-3 text-base [&_svg]:size-5",
  xl: "h-11 gap-2 px-4 text-base [&_svg]:size-5",
  "2xl": "h-12 gap-2.5 px-5 text-lg [&_svg]:size-5",
  "3xl": "h-14 gap-2.5 px-6 text-xl [&_svg]:size-6",
};

const JUSTIFY_CLASSES: Record<ButtonJustify, string> = {
  center: "justify-center",
  start: "justify-start",
  end: "justify-end",
  between: "justify-between",
};

const BASE = `relative inline-flex items-center whitespace-nowrap font-semibold transition-colors ${FOCUS_RING} ${DISABLED} ${PRESSED_MARK}`;

/** The props that set how a Button looks, which `getButtonClasses` also takes. */
export interface ButtonStyleProps {
  /** How much the button stands out. Give the main action on a screen `solid`, and the actions beside it a quieter variant. */
  variant?: ButtonVariant;
  /**
   * The color family. Use `danger` for an action that deletes something.
   * @default The tone of a container that sets `ButtonToneContext`, such as Alert, or "primary"
   */
  tone?: ButtonTone;
  /** Sets the height, padding, text size and icon size together. */
  size?: ButtonSize;
  /** Defaults to `md`, the step form fields use, so a button beside an input shares its corners. */
  radius?: ButtonRadius;
  /** Stretches the button to the width of its container. */
  fullWidth?: boolean;
  /**
   * Where the content sits, for a `fullWidth` button: `between` pushes `start` and `end` to the edges.
   * @default "center"
   */
  justify?: ButtonJustify;
  /** Uses less height and padding at the same text size, for a dense toolbar or table row. */
  compact?: boolean;
  /** Classes added after Button's own, which win where they clash. */
  className?: string;
}

/** Returns Button's classes for an element that can't be a Button, such as the label of a file input. */
export function getButtonClasses({
  variant = "solid",
  tone = "primary",
  size = "md",
  radius = "md",
  fullWidth = false,
  justify = "center",
  compact = false,
  className,
}: ButtonStyleProps = {}): string {
  return cn(
    BASE,
    VARIANTS[variant][tone],
    compact ? COMPACT_SIZES[size] : SIZES[size],
    JUSTIFY_CLASSES[justify],
    RADIUS_CLASSES[radius],
    fullWidth && "w-full",
    className,
  );
}

/** The props a Button takes whether it renders a `<button>` or, with `href`, an `<a>`. */
export interface ButtonCommonProps extends ButtonStyleProps {
  /** Shows a spinner and ignores clicks, while keeping the button focusable and setting `aria-busy`. */
  loading?: boolean;
  /** The label while `loading`, such as "Saving…", in place of `children`. */
  loadingText?: ReactNode;
  /**
   * Where the spinner shows while `loading`: `start` in place of the `start` icon, or `center`
   * over the label, which stays hidden so the button keeps its width.
   * @default "start"
   */
  loadingPlacement?: ButtonLoadingPlacement;
  /**
   * Your own spinner in place of Adire UI's, such as one that matches your brand.
   * @default Spinner
   */
  spinner?: ReactNode;
  /**
   * Keeps a disabled button in the Tab order with `aria-disabled` in place of `disabled`, so a
   * tooltip can say why it's unavailable. Presses are ignored as they are while `loading`.
   */
  focusableWhenDisabled?: boolean;
  /**
   * An icon before the label, sized to match `size`. Add `aria-hidden` to it, since the
   * label names the button. The spinner replaces it while `loading`.
   */
  start?: ReactNode;
  /** An icon after the label, such as a chevron, sized to match `size`. Add `aria-hidden` to it. */
  end?: ReactNode;
  /** The label. Required, because a button with no content has no accessible name. */
  children: ReactNode;
}

/** Button's props: the style props, plus a `<button>`'s attributes, or an `<a>`'s when you pass `href`. */
export type ButtonProps =
  | (ButtonCommonProps &
      ComponentProps<"button"> & {
        href?: undefined;
        /** Makes the button a toggle that stays pressed, such as Bold in a toolbar: it sets `aria-pressed` and shows a bar under the label while `true`. */
        pressed?: boolean;
      })
  | (ButtonCommonProps &
      ComponentProps<"a"> & {
        /** Renders a link to this address, styled as a button, instead of a `<button>`. */
        href: string;
        /**
         * Replaces the router link for this one button, such as `"a"` so the browser downloads a file.
         * @default LinkProvider's link, or "a"
         */
        linkAs?: ElementType;
      });

/** A native `<button>` for an action, or an `<a>` with the same classes when you pass `href`. */
export function Button(props: ButtonProps) {
  const containerTone = use(ButtonToneContext);
  const {
    variant = "solid",
    tone = containerTone ?? "primary",
    size = "md",
    radius = "md",
    fullWidth = false,
    justify = "center",
    compact = false,
    loading = false,
    loadingText,
    loadingPlacement = "start",
    spinner,
    focusableWhenDisabled = false,
    start,
    end,
    className,
    children,
    ...rest
  } = props;
  const classes = getButtonClasses({
    variant,
    tone,
    size,
    radius,
    fullWidth,
    justify,
    compact,
    className,
  });
  /* The spinner takes the start icon's place rather than sitting beside it, so
	   the button keeps its width and nothing shifts when a click starts work.
	   Both are sized by the size's own icon rule, as icon-button does. */
  const spinnerNode = spinner ?? <Spinner />;
  const label = loading && loadingText !== undefined ? loadingText : children;
  const centered = loading && loadingPlacement === "center";
  const content = centered ? (
    <>
      {/* Transparent, not invisible or removed: the button keeps its width, and the label
          stays its accessible name, which visibility: hidden would drop. */}
      <span className="inline-flex items-center gap-[inherit] opacity-0">
        {start}
        {label}
        {end}
      </span>
      <span className="absolute inset-0 grid place-items-center">
        {spinnerNode}
      </span>
    </>
  ) : (
    <>
      {loading ? spinnerNode : start}
      {label}
      {end}
    </>
  );

  if (rest.href !== undefined) {
    const { href, linkAs, ...anchorProps } = rest as ComponentProps<"a"> & {
      href: string;
      linkAs?: ElementType;
    };
    return (
      <Link
        /* The button, or the link when it has `href`. */
        data-slot="button"
        as={linkAs}
        href={href}
        className={classes}
        aria-busy={loading || undefined}
        {...anchorProps}
      >
        {content}
      </Link>
    );
  }

  const {
    type = "button",
    disabled,
    pressed,
    ...buttonProps
  } = rest as ComponentProps<"button"> & { pressed?: boolean };
  const softDisabled = Boolean(disabled) && focusableWhenDisabled;
  const inert = loading || softDisabled;
  return (
    <button
      data-slot="button"
      type={type}
      className={classes}
      /* Stays focusable while loading: disabling drops focus to <body> and
			   silences aria-busy. Activation is swallowed instead. */
      disabled={softDisabled ? undefined : disabled}
      aria-disabled={inert || undefined}
      aria-busy={loading || undefined}
      aria-pressed={pressed}
      {...buttonProps}
      /* After the spread, so the guard cannot be overwritten. preventDefault
			   also stops a submit button from submitting mid-request. */
      onClick={(event) => {
        if (inert) {
          event.preventDefault();
          return;
        }
        buttonProps.onClick?.(event);
      }}
    >
      {content}
    </button>
  );
}
