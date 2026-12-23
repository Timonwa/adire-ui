"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { keepFocusNearby, useMergedRefs } from "@/lib/utils/refs";
import {
  LABEL_TONES,
  RADII,
  TARGET_FLOOR,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

export type TagVariant = "solid" | "soft" | "outline";
export type TagTone = Tone;
export type TagSize = Size;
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

export interface TagProps extends ComponentProps<"span"> {
  /** Required: a tag with no content has no accessible name. */
  children: ReactNode;
  variant?: TagVariant;
  tone?: TagTone;
  size?: TagSize;
  radius?: TagRadius;
  /** Leading content — an icon or avatar. */
  start?: ReactNode;
  /**
   * Passing this renders a remove button; the tag stays a label either way. Removing
   * the tag is the caller's to do; when it goes with focus inside, focus moves to the
   * next control after it, or the one before.
   */
  onRemove?: () => void;
  /** Accessible name for the remove button; the tag text is appended. */
  removeLabel?: string;
  /**
   * The tag's text for the remove button's name. Required when children are
   * not a plain string, or a row of removes all announce as just "Remove".
   */
  name?: string;
}

/**
 * Categorical label — keywords, filters applied, assignees. Optionally
 * removable. Read, not pressed: for a pressable label use Chip; for status or
 * counts use Badge.
 */
export function Tag({
  variant = "soft",
  tone = "neutral",
  size = "md",
  radius = "lg",
  start,
  onRemove,
  removeLabel = "Remove",
  name,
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
      data-slot="tag"
      className={cn(
        "inline-flex max-w-full items-center whitespace-nowrap font-medium",
        LABEL_TONES[variant][tone],
        sizes.tag,
        RADII[radius],
        className,
      )}
      {...props}
    >
      {start && (
        <span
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
          data-slot="tag-remove"
          type="button"
          onClick={onRemove}
          /* The tag text joins the name, so a row of removes stays distinguishable. */
          aria-label={`${removeLabel} ${name ?? (typeof children === "string" ? children : "")}`.trim()}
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
