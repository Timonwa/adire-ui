"use client";

import {
  useEffect,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils/cn";
import { SIZES as SIZE_STEPS, TEXT_CLASSES } from "@/lib/utils/scales";

/** The values of `tone`: the spinner's color, or `auto` to take the surrounding text color. */
export const SPINNER_TONES = [
  "auto",
  "primary",
  "secondary",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;
/** A value of `tone`: the spinner's color, or `auto` to take the surrounding text color. */
export type SpinnerTone = (typeof SPINNER_TONES)[number];

/** The values of `size`: the `xs` to `3xl` steps, plus `text`, as tall as the surrounding font. */
export const SPINNER_SIZES = [...SIZE_STEPS, "text"] as const;
/** A value of `size`: a step from `xs` to `3xl`, or `text` to follow the font size around it. */
export type SpinnerSize = (typeof SPINNER_SIZES)[number];

/** The values of `variant`: the spinner's shape. */
export const SPINNER_VARIANTS = ["ring", "dots", "bars"] as const;
/** A value of `variant`: a spinning `ring`, three pulsing `dots` or three pulsing `bars`. */
export type SpinnerVariant = (typeof SPINNER_VARIANTS)[number];

/** The values of `thickness`: how heavy the ring's line is. */
export const SPINNER_THICKNESSES = ["thin", "medium", "thick"] as const;
/** A value of `thickness`: `thin`, `medium` or `thick`. */
export type SpinnerThickness = (typeof SPINNER_THICKNESSES)[number];

/** The values of `speed`: how fast the spinner moves. */
export const SPINNER_SPEEDS = ["slow", "normal", "fast"] as const;
/** A value of `speed`: `slow`, `normal` or `fast`. */
export type SpinnerSpeed = (typeof SPINNER_SPEEDS)[number];

/** The values of `labelPlacement`: where a visible label sits. */
export const SPINNER_LABEL_PLACEMENTS = ["bottom", "end"] as const;
/** A value of `labelPlacement`: `bottom`, the label under the spinner, or `end`, after it on one line. */
export type SpinnerLabelPlacement = (typeof SPINNER_LABEL_PLACEMENTS)[number];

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
  text: "size-[1em]",
};

const LABEL_SIZES: Record<SpinnerSize, string> = {
  ...TEXT_CLASSES,
  text: "",
};

const LABEL_PLACEMENTS: Record<SpinnerLabelPlacement, string> = {
  bottom: "flex-col text-center",
  end: "",
};

const STROKE_WIDTHS: Record<SpinnerThickness, number> = {
  thin: 1.5,
  medium: 2,
  thick: 3,
};

const DURATION_CLASSES: Record<SpinnerSpeed, string> = {
  slow: "[animation-duration:1.6s]",
  normal: "",
  fast: "[animation-duration:0.6s]",
};

/* The three dots or bars start a third of a cycle apart, so the pulse travels across them. */
const STAGGER = ["0s", "0.2s", "0.4s"];

/** Props for `Spinner`: an `<svg>`'s own props, which reach the drawing, plus the spinner's. */
export interface SpinnerProps extends Omit<ComponentProps<"svg">, "children"> {
  /** The spinner's color. `auto` takes the surrounding text color, for a spinner inside a button or a line of text. */
  tone?: SpinnerTone;
  /** The spinner's size. `text` makes it as tall as the font around it. */
  size?: SpinnerSize;
  /**
   * The spinner's shape.
   * @default "ring"
   */
  variant?: SpinnerVariant;
  /**
   * How heavy the ring's line is. The dots and bars don't use it.
   * @default "medium"
   */
  thickness?: SpinnerThickness;
  /**
   * How fast the spinner moves.
   * @default "normal"
   */
  speed?: SpinnerSpeed;
  /**
   * Words a screen reader announces for the wait, such as "Loading results", in a
   * `role="status"` region. Set `showLabel` to show them too. Leave it out inside a component that
   * already announces, such as a loading Button.
   */
  label?: string;
  /** Shows the label on screen. With no `label`, it shows and announces "Loading…". */
  showLabel?: boolean;
  /**
   * Where the label sits with `showLabel`: under the spinner, or after it on one line.
   * @default "bottom"
   */
  labelPlacement?: SpinnerLabelPlacement;
  /**
   * With `children`, shows the spinner while `true` and the children once it's `false`.
   * @default true
   */
  loading?: boolean;
  /** Content shown in the spinner's place once `loading` is `false`, such as the results that were loading. */
  children?: ReactNode;
}

/**
 * Shows that something is loading, as a spinning ring, pulsing dots or pulsing bars. With
 * `children` and `loading`, it stands in for the content until it arrives. Button, IconButton
 * and Select render it for their loading states.
 */
export function Spinner({
  tone = "auto",
  size = "md",
  variant = "ring",
  thickness = "medium",
  speed = "normal",
  label,
  showLabel = false,
  labelPlacement = "bottom",
  loading = true,
  children,
  className,
  ...props
}: SpinnerProps) {
  /* The label arrives one commit after its status region mounts: a region that
     arrives already full is often read by no screen reader (4.1.3). */
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  if (children !== undefined && !loading) return <>{children}</>;

  const pulse = cn("animate-pulse", DURATION_CLASSES[speed]);
  const drawing =
    variant === "ring" ? (
      <>
        {/* r=9 matches the arc, so track and arc sit on one circle. */}
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth={STROKE_WIDTHS[thickness]}
        />
        <path
          d="M21 12a9 9 0 1 1-6.219-8.56"
          stroke="currentColor"
          strokeWidth={STROKE_WIDTHS[thickness]}
          strokeLinecap="round"
        />
      </>
    ) : variant === "dots" ? (
      [5, 12, 19].map((cx, index) => (
        <circle
          key={cx}
          className={pulse}
          style={{ animationDelay: STAGGER[index] }}
          cx={cx}
          cy="12"
          r="2.5"
          fill="currentColor"
        />
      ))
    ) : (
      [4, 10.5, 17].map((x, index) => (
        <rect
          key={x}
          className={pulse}
          style={{ animationDelay: STAGGER[index] }}
          x={x}
          y="5"
          width="3"
          height="14"
          rx="1"
          fill="currentColor"
        />
      ))
    );

  const graphic = (
    <svg
      /* The spinner's drawing: a ring, dots or bars. */
      data-slot="spinner"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn(
        variant === "ring" && cn("animate-spin", DURATION_CLASSES[speed]),
        TONES[tone],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {drawing}
    </svg>
  );

  const words = label || (showLabel ? "Loading…" : "");
  if (!words) return graphic;

  /* A live region needs a real text node — an aria-label-only SVG region is
	   announced inconsistently (NVDA often skips it). */
  return (
    <span
      role="status"
      className={cn(
        "inline-flex",
        showLabel && "items-center gap-2",
        showLabel && LABEL_PLACEMENTS[labelPlacement],
      )}
    >
      <span className="sr-only">{isMounted ? words : ""}</span>
      {graphic}
      {/* Drawn apart from the announced copy, which arrives late: the words are there on
          the first paint, and nothing moves when the region fills. */}
      {showLabel && (
        <span
          /* The visible label, with `showLabel`. */
          data-slot="spinner-label"
          aria-hidden="true"
          className={LABEL_SIZES[size]}
        >
          {words}
        </span>
      )}
    </span>
  );
}
