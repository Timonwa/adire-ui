"use client";

import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { keepFocusNearby } from "@/lib/utils/focus";
import { useMergedRefs } from "@/lib/utils/refs";
import { Link } from "@/ui/base/link";
import {
  FOCUS_RING,
  LABEL_SURFACE_TONE_CLASSES,
  LABEL_TONE_CLASSES,
  RADIUS_CLASSES,
  TARGET_FLOOR,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** The values of `variant`: `solid` fills the tag, `surface` tints it with a border, `soft` tints it, and `outline` draws its border. */
export const TAG_VARIANTS = ["solid", "surface", "soft", "outline"] as const;
/** A value of `variant`: how the tag is painted. */
export type TagVariant = (typeof TAG_VARIANTS)[number];
/** A value of `tone`: the color family, such as `neutral` or `success`. */
export type TagTone = Tone;
/** A value of `size`: the height, padding, and text size together, from `xs` to `3xl`. */
export type TagSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type TagRadius = Radius;

const VARIANT_CLASSES: Record<TagVariant, Record<TagTone, string>> = {
  ...LABEL_TONE_CLASSES,
  surface: LABEL_SURFACE_TONE_CLASSES,
};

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
  /** The tag's text. Text that doesn't fit is cut off with an ellipsis, and screen readers still read all of it. */
  children: ReactNode;
  /** How the tag is painted: `solid` fills it, `surface` tints it with a border, `soft` tints it, and `outline` draws only its border. */
  variant?: TagVariant;
  /** The color family. Use a status tone, such as `success` or `danger`, only when the tag marks that status. */
  tone?: TagTone;
  /** Sets the height, padding, and text size together. */
  size?: TagSize;
  /** Sets the corners. `full` makes the tag a pill. */
  radius?: TagRadius;
  /** An icon or a small picture before the text, hidden from screen readers. */
  start?: ReactNode;
  /** An icon after the text, before the remove button, hidden from screen readers. */
  end?: ReactNode;
  /** Makes the tag's text a link to this address, such as the page for a keyword. It goes through the link `LinkProvider` sets. */
  href?: string;
  /**
   * The component this tag's link renders in place of your router's, such as `"a"`.
   * @default LinkProvider's link, or "a"
   */
  linkAs?: ElementType;
  /** Disables the remove button, which dims, and shows the text without its link. The text doesn't dim, because people still read it. */
  disabled?: boolean;
  /**
   * Adds a remove button that calls this. Take the tag out of your own list here, because
   * Tag doesn't remove itself.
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
 * A label for something chosen, such as a keyword, an applied filter, or a person, with an
 * optional remove button. It's read, not pressed: for a label that toggles, use Chip, and
 * for a status or a count, use Badge.
 */
export function Tag({
  variant = "soft",
  tone = "neutral",
  size = "md",
  radius = "lg",
  start,
  end,
  href,
  linkAs,
  disabled = false,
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
        VARIANT_CLASSES[variant][tone],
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
      {href && !disabled ? (
        <Link
          /* The tag's text as a link, with `href`. */
          data-slot="tag-link"
          href={href}
          as={linkAs}
          className={cn(
            "truncate rounded-xs no-underline hover:underline",
            FOCUS_RING,
          )}
        >
          {children}
        </Link>
      ) : (
        <span className="truncate">{children}</span>
      )}
      {end && (
        <span
          /* The box holding `end`, hidden from screen readers. */
          data-slot="tag-end"
          aria-hidden="true"
          className="flex shrink-0 items-center [&_svg]:size-[1.1em]"
        >
          {end}
        </span>
      )}
      {onRemove && (
        <button
          /* The remove button, rendered with `onRemove`. */
          data-slot="tag-remove"
          type="button"
          disabled={disabled}
          onClick={onRemove}
          onKeyDown={(event) => {
            /* Backspace and Delete remove a tag, as they delete a chosen item in a text field. */
            if (event.key === "Backspace" || event.key === "Delete") {
              event.preventDefault();
              onRemove();
            }
          }}
          /* The tag text joins the name, so a row of removes stays distinguishable. */
          aria-label={`${removeLabel} ${textValue ?? (typeof children === "string" ? children : "")}`.trim()}
          className={cn(
            /* Padding gives the glyph room to sit in; TARGET_FLOOR keeps the hit area
               24px at any density, where the padding alone is 21px on Compact (2.5.8). */
            TARGET_FLOOR,
            "-me-1.5 box-content flex shrink-0 items-center justify-center rounded-full p-1.5 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current disabled:cursor-not-allowed disabled:opacity-50",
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
