"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import type { Size } from "@/lib/utils/scales";

/** A value of `tone`: the spinner's color, or `auto` to take the surrounding text color. */
export type SpinnerTone =
  | "auto"
  | "primary"
  | "secondary"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";
/** A value of `size`: the spinner's diameter, from `xs` to `3xl`. */
export type SpinnerSize = Size;

/* Local: a spinner is a stroke, so its tone is a text color, and it adds `auto`
   for the embedded case where the parent already knows the color. */
const TONES: Record<SpinnerTone, string> = {
  auto: "text-current",
  primary: "text-accent",
  secondary: "text-secondary",
  neutral: "text-muted",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  info: "text-info",
};

const SIZES: Record<SpinnerSize, string> = {
  xs: "size-3",
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-8",
  "2xl": "size-10",
  "3xl": "size-12",
};

/** Props for `Spinner`: an `<svg>`'s own props, which reach the circle, plus the spinner's. */
export interface SpinnerProps extends ComponentProps<"svg"> {
  /** The spinner's color. `auto` takes the surrounding text color, for a spinner inside a button or a line of text. */
  tone?: SpinnerTone;
  /** The spinner's diameter. */
  size?: SpinnerSize;
  /**
   * Words a screen reader announces for the wait, such as "Loading results", in a
   * `role="status"` region. Leave it out inside a component that already announces, such as a loading Button.
   */
  label?: string;
}

/** A spinning circle that shows something is loading. Button, IconButton and Select render it for their loading states. */
export function Spinner({
  tone = "auto",
  size = "md",
  label,
  className,
  ...props
}: SpinnerProps) {
  /* The label arrives one commit after its status region mounts: a region that
     arrives already full is often read by no screen reader (4.1.3). */
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  const circle = (
    <svg
      /* The spinning circle. */
      data-slot="spinner"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("animate-spin", TONES[tone], SIZES[size], className)}
      {...props}
    >
      {/* r=9 matches the arc, so track and arc sit on one circle. */}
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M21 12a9 9 0 1 1-6.219-8.56"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );

  if (!label) return circle;

  /* A live region needs a real text node — an aria-label-only SVG region is
	   announced inconsistently (NVDA often skips it). */
  return (
    <span role="status" className="inline-flex">
      <span className="sr-only">{isMounted ? label : ""}</span>
      {circle}
    </span>
  );
}
