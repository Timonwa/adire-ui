"use client";

import { use } from "react";
import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/utils/cn";
import { Link } from "@/ui/base/link";
import { Spinner } from "@/ui/base/spinner";
import {
  ButtonToneContext,
  getButtonClasses,
  type ButtonRadius,
  type ButtonSize,
  type ButtonTone,
  type ButtonVariant,
} from "@/ui/base/button";

/** A value of `variant`: how much the button stands out, the same steps Button takes. */
export type IconButtonVariant = ButtonVariant;
/** A value of `tone`: the color family, such as `neutral` or `danger`. */
export type IconButtonTone = ButtonTone;
/** A value of `size`: the square's side and the icon's size together, from `xs` to `3xl`. */
export type IconButtonSize = ButtonSize;
/** A value of `radius`: the corners, from `none` to `full`. */
export type IconButtonRadius = ButtonRadius;

/** The values of `edge`: the side of the button whose icon lines up with the edge of the text around it. */
export const ICON_BUTTON_EDGES = ["start", "end"] as const;
/** A value of `edge`: `start` for a button at the start of a row, or `end` for one at its end. */
export type IconButtonEdge = (typeof ICON_BUTTON_EDGES)[number];

/* Half of (box side - icon side) at each size, so the icon's edge meets the text's. */
const EDGE_CLASSES: Record<IconButtonEdge, Record<IconButtonSize, string>> = {
  start: {
    xs: "-ms-1.75",
    sm: "-ms-2",
    md: "-ms-2.5",
    lg: "-ms-3",
    xl: "-ms-3",
    "2xl": "-ms-3.5",
    "3xl": "-ms-4",
  },
  end: {
    xs: "-me-1.75",
    sm: "-me-2",
    md: "-me-2.5",
    lg: "-me-3",
    xl: "-me-3",
    "2xl": "-me-3.5",
    "3xl": "-me-4",
  },
};

/* Square boxes matching Button's height ladder; the icon scales with the box. */
const SIZES: Record<IconButtonSize, string> = {
  xs: "size-7 [&_svg]:size-3.5",
  sm: "size-8 [&_svg]:size-4",
  md: "size-10 [&_svg]:size-5",
  lg: "size-11 [&_svg]:size-5",
  xl: "size-12 [&_svg]:size-6",
  "2xl": "size-14 [&_svg]:size-7",
  "3xl": "size-16 [&_svg]:size-8",
};

/** The props an IconButton takes whether it renders a `<button>` or, with `href`, an `<a>`. */
export interface IconButtonCommonProps {
  /**
   * The button's accessible name, set as `aria-label`. Required, because the icon
   * gives a screen reader nothing to read.
   */
  label: string;
  /** How much the button stands out. `ghost` suits a close or toolbar button. */
  variant?: IconButtonVariant;
  /**
   * The color family. Use `danger` for an action that deletes something.
   * @default The tone of a container that sets `ButtonToneContext`, such as Alert, or "neutral"
   */
  tone?: IconButtonTone;
  /** Sets the square's side and the icon's size together, matching Button's height at each step. */
  size?: IconButtonSize;
  /** The corners. `full` makes a round button. */
  radius?: IconButtonRadius;
  /** Shows a spinner in place of the icon and ignores clicks, while keeping the button focusable and setting `aria-busy`. With `href`, the link still works. */
  loading?: boolean;
  /**
   * Pulls the button out by the space around its icon on one side, so the icon lines up with
   * the text over or under it, such as a close button at the end of a heading row.
   */
  edge?: IconButtonEdge;
}

/** IconButton's props: the common props, plus a `<button>`'s attributes, or an `<a>`'s when you pass `href`. */
export type IconButtonProps =
  | (IconButtonCommonProps &
      Omit<ComponentProps<"button">, "aria-label"> & {
        /** Makes the button a toggle that stays pressed, such as a "Show the grid" button in a toolbar: it sets `aria-pressed` and looks pushed in while `true`. The `link` variant ignores it. */
        pressed?: boolean;
        href?: undefined;
      })
  | (IconButtonCommonProps &
      Omit<ComponentProps<"a">, "aria-label"> & {
        /**
         * Replaces the router link for this one button, such as `"a"` so the browser handles the address.
         * @default LinkProvider's link, or "a"
         */
        linkAs?: ElementType;
        /** Renders a link to this address, styled as an icon button, instead of a `<button>`. */
        href: string;
      });

/** A square button for one icon, with `label` as its accessible name, or a link when you pass `href`. */
export function IconButton(props: IconButtonProps) {
  const containerTone = use(ButtonToneContext);
  const {
    label,
    variant = "ghost",
    tone = containerTone ?? "neutral",
    size = "md",
    radius = "md",
    loading = false,
    edge,
    className,
    children,
    ...rest
  } = props;
  const { pressed: isPressed } = rest as { pressed?: boolean };
  const classes = cn(
    getButtonClasses({ variant, tone, radius, pressed: isPressed }),
    /* Square sizing replaces Button's text-driven padding. */
    "p-0",
    SIZES[size],
    edge && EDGE_CLASSES[edge][size],
    className,
  );
  const content = loading ? <Spinner /> : children;

  if (rest.href !== undefined) {
    const { href, linkAs, ...anchorProps } = rest as ComponentProps<"a"> & {
      href: string;
      linkAs?: ElementType;
    };
    return (
      <Link
        /* The icon button, or the link when it has `href`. */
        data-slot="icon-button"
        as={linkAs}
        href={href}
        aria-label={label}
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
  return (
    <button
      /* The icon button, or the link when it has `href`. */
      data-slot="icon-button"
      type={type}
      aria-label={label}
      className={classes}
      /* Stays focusable while loading: disabling drops focus to <body> and
			   silences aria-busy. Activation is swallowed instead. */
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      aria-pressed={variant === "link" ? undefined : pressed}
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
