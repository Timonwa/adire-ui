"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { keepFocusNearby } from "@/lib/utils/focus";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  LABEL_TONE_CLASSES,
  RADIUS_CLASSES,
  TARGET_FLOOR,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** A value of `variant`: how the tag is painted, as a solid fill, a tint or an outline. */
export type TagVariant = "solid" | "soft" | "outline";
/** A value of `tone`: the color family, such as `neutral` or `info`. */
export type TagTone = Tone;
/** A value of `size`: the height, padding and text size together, from `xs` to `3xl`. */
export type TagSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type TagRadius = Radius;

const SIZES: Record<TagSize, { tag: string; close: string }> = {
  xs: { tag: "h-5 gap-1 px-1.5 text-2xs", close: "size-3" },
  sm: { tag: "h-6 gap-1 px-2 text-xs", close: "size-3" },
  md: { tag: "h-7 gap-1.5 px-2.5 text-xs", close: "size-3.5" },
  lg: { tag: "h-8 gap-1.5 px-3 text-sm", close: "size-4" },
  xl: { tag: "h-9 gap-2 px-3.5 text-base", close: "size-4" },
  "2xl": { tag: "h-10 gap-2 px-4 text-lg", close: "size-5" },
  "3xl": { tag: "h-12 gap-2.5 px-5 text-xl", close: "size-6" },
};

/** Tag's props. Every other `<span>` prop passes through to the tag. */
export interface TagProps extends ComponentProps<"span"> {
  /** The tag's text. Text that doesn't fit is cut off with an ellipsis. */
  children: ReactNode;
  /** How the tag is painted: a solid fill, a tint or an outline. */
  variant?: TagVariant;
  /** The color family. Use a status tone only when the tag marks that status. */
  tone?: TagTone;
  /** Sets the height, padding and text size together. */
  size?: TagSize;
  /** Sets the corners. */
  radius?: TagRadius;
  /** An icon or avatar before the text, hidden from screen readers. */
  start?: ReactNode;
  /**
   * Renders a remove button that calls this. Removing the tag is your code's job. When it
   * goes with focus inside, focus moves to the next control after it, or the one before.
   */
  onRemove?: () => void;
  /** The first word of the remove button's accessible name, which ends with the tag's text, as in "Remove indigo". */
  removeLabel?: string;
  /**
   * The tag's text as plain words, for the remove button's name. Pass it when `children`
   * isn't a plain string, or every remove button in a row is named only "Remove".
   */
  textValue?: string;
}

/**
 * A label for something chosen, such as a keyword, an applied filter or a person, with an
 * optional remove button. It's read, not pressed: for a label that toggles, use Chip, and
 * for a status or a count, use Badge.
 */
export function Tag({
  variant = "soft",
  tone = "neutral",
  size = "md",
  radius = "lg",
  start,
  onRemove,
  removeLabel = "Remove",
  textValue,
  className,
  children,
  ref,
  ...props
}: TagProps) {
  const sizes = SIZES[size];
  const mergedRef = useMergedRefs(keepFocusNearby, ref);

  return (
    <span
      ref={mergedRef}
      /* The tag. */
      data-slot="tag"
      className={cn(
        "inline-flex max-w-full items-center whitespace-nowrap font-medium",
        LABEL_TONE_CLASSES[variant][tone],
        sizes.tag,
        RADIUS_CLASSES[radius],
        className,
      )}
      {...props}
    >
      {start && (
        <span
          /* The box holding `start`, hidden from screen readers. */
          data-slot="tag-icon"
          aria-hidden="true"
          className="flex shrink-0 items-center [&_svg]:size-[1.1em]"
        >
          {start}
        </span>
      )}
      <span className="truncate">{children}</span>
      {onRemove && (
        <button
          /* The remove button, rendered with `onRemove`. */
          data-slot="tag-remove"
          type="button"
          onClick={onRemove}
          /* The tag text joins the name, so a row of removes stays distinguishable. */
          aria-label={`${removeLabel} ${textValue ?? (typeof children === "string" ? children : "")}`.trim()}
          className={cn(
            /* Padding gives the glyph room to sit in; TARGET_FLOOR keeps the hit area
               24px at any density, where the padding alone is 21px on Compact (2.5.8). */
            TARGET_FLOOR,
            "-me-1.5 box-content flex shrink-0 items-center justify-center rounded-full p-1.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current",
            sizes.close,
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
            className="size-full"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      )}
    </span>
  );
}
