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
  RADII,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";
import { Link } from "@/ui/base/link";
import { Spinner } from "@/ui/base/spinner";

/** How an interactive control is painted, loudest first. */
export const INTERACTIVE_VARIANTS = [
  "solid",
  "soft",
  "outline",
  "ghost",
  "link",
] as const;
export type ButtonVariant = (typeof INTERACTIVE_VARIANTS)[number];
export type ButtonTone = Tone;
export type ButtonSize = Size;
export type ButtonRadius = Radius;

/** The tone a container hands its buttons, as an Alert does its actions; a button's own `tone` still wins. */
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

const BASE = `inline-flex items-center justify-center whitespace-nowrap font-semibold transition-colors ${FOCUS_RING} ${DISABLED}`;

export interface ButtonStyleProps {
  variant?: ButtonVariant;
  tone?: ButtonTone;
  size?: ButtonSize;
  /** Defaults to `md`, the step form fields use, so a button beside an input shares its corners. */
  radius?: ButtonRadius;
  fullWidth?: boolean;
  className?: string;
}

/** The button styling alone — for anything that must look like a button without being one. */
export function getButtonClasses({
  variant = "solid",
  tone = "primary",
  size = "md",
  radius = "md",
  fullWidth = false,
  className,
}: ButtonStyleProps = {}): string {
  return cn(
    BASE,
    VARIANTS[variant][tone],
    SIZES[size],
    RADII[radius],
    fullWidth && "w-full",
    className,
  );
}

export interface ButtonCommonProps extends ButtonStyleProps {
  loading?: boolean;
  /**
   * Icon at the reading start — decorative, so it carries no name of its own
   * and the label beside it names the button. Replaced by the spinner while
   * loading, rather than pushed along by it.
   */
  start?: ReactNode;
  /** Icon at the reading end — a chevron, an external-link mark. */
  end?: ReactNode;
  /** Required: a button with no content has no accessible name. */
  children: ReactNode;
}

/** With `href` the button renders as an anchor, so links never nest a button inside an `<a>`. */
export type ButtonProps =
  | (ButtonCommonProps & ComponentProps<"button"> & { href?: undefined })
  | (ButtonCommonProps &
      ComponentProps<"a"> & {
        href: string;
        /** Router link for this instance; the default lives in link.tsx. */
        linkAs?: ElementType;
      });

export function Button(props: ButtonProps) {
  const containerTone = use(ButtonToneContext);
  const {
    variant = "solid",
    tone = containerTone ?? "primary",
    size = "md",
    radius = "md",
    fullWidth = false,
    loading = false,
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
    className,
  });
  /* The spinner takes the start icon's place rather than sitting beside it, so
	   the button keeps its width and nothing shifts when a click starts work.
	   Both are sized by the size's own icon rule, as icon-button does. */
  const content = (
    <>
      {loading ? <Spinner /> : start}
      {children}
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
    ...buttonProps
  } = rest as ComponentProps<"button">;
  return (
    <button
      data-slot="button"
      type={type}
      className={classes}
      /* Stays focusable while loading: disabling drops focus to <body> and
			   silences aria-busy. Activation is swallowed instead. */
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      {...buttonProps}
      /* After the spread, so the guard cannot be overwritten. preventDefault
			   also stops a submit button from submitting mid-request. */
      onClick={(event) => {
        if (loading) {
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
