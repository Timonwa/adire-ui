"use client";

import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/utils/cn";
import { Link } from "@/ui/base/link";
import { Spinner } from "@/ui/base/spinner";
import {
  getButtonClasses,
  type ButtonRadius,
  type ButtonSize,
  type ButtonTone,
  type ButtonVariant,
} from "@/ui/base/button";

export type IconButtonVariant = ButtonVariant;
export type IconButtonTone = ButtonTone;
export type IconButtonSize = ButtonSize;
export type IconButtonRadius = ButtonRadius;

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

export interface IconButtonCommonProps {
  /**
   * Accessible name — REQUIRED. An icon-only control is meaningless to a
   * screen reader without it ("button" tells a user nothing).
   */
  label: string;
  variant?: IconButtonVariant;
  tone?: IconButtonTone;
  size?: IconButtonSize;
  radius?: IconButtonRadius;
  loading?: boolean;
}

/** With `href` it renders as an anchor, same as Button. */
export type IconButtonProps =
  | (IconButtonCommonProps &
      Omit<ComponentProps<"button">, "aria-label"> & {
        href?: undefined;
      })
  | (IconButtonCommonProps &
      Omit<ComponentProps<"a">, "aria-label"> & {
        /** Router link for this instance; the default lives in link.tsx. */
        linkAs?: ElementType;
        href: string;
      });

/** Square button for a single icon — the label is the screen reader's text. */
export function IconButton(props: IconButtonProps) {
  const {
    label,
    variant = "ghost",
    tone = "neutral",
    size = "md",
    radius = "md",
    loading = false,
    className,
    children,
    ...rest
  } = props;
  const classes = cn(
    getButtonClasses({ variant, tone, radius }),
    /* Square sizing replaces Button's text-driven padding. */
    "p-0",
    SIZES[size],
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
    ...buttonProps
  } = rest as ComponentProps<"button">;
  return (
    <button
      data-slot="icon-button"
      type={type}
      aria-label={label}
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
