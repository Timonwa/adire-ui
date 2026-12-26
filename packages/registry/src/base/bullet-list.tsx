"use client";

import type { ComponentProps } from "react";
import { createContext, useContext } from "react";
import { cn } from "@/lib/utils/cn";
import { FILL_TONES, type Size, type Tone } from "@/lib/utils/scales";

/** A value of `tone`: the dots' color family, such as `primary` or `success`. */
export type BulletListTone = Tone;
/** A value of `size`: the text size, the dot size and the space between items together, from `xs` to `3xl`. */
export type BulletListSize = Size;

/* Dot top-margins are (line-height − dot)/2, pinning the dot to the first line. */
const SIZES: Record<
  BulletListSize,
  { list: string; item: string; dot: string }
> = {
  xs: { list: "gap-1", item: "gap-2 text-xs", dot: "size-1.5 mt-[0.42em]" },
  sm: {
    list: "gap-1.5",
    item: "gap-2 text-sm",
    dot: "size-1.5 mt-[0.45em]",
  },
  md: { list: "gap-2", item: "gap-2.5 text-base", dot: "size-2 mt-2" },
  lg: {
    list: "gap-2.5",
    item: "gap-3 text-lg",
    dot: "size-2.5 mt-[0.5em]",
  },
  xl: { list: "gap-3", item: "gap-3 text-xl", dot: "size-2.5 mt-[0.5em]" },
  "2xl": { list: "gap-3.5", item: "gap-3.5 text-2xl", dot: "size-3 mt-2.5" },
  "3xl": {
    list: "gap-4",
    item: "gap-4 text-3xl",
    dot: "size-3.5 mt-[0.52em]",
  },
};

const BulletListContext = createContext<{
  tone: BulletListTone;
  size: BulletListSize;
}>({
  tone: "primary",
  size: "md",
});

/** BulletList's props, plus a `<ul>`'s attributes. */
export interface BulletListProps extends ComponentProps<"ul"> {
  /** The dots' color for the whole list. A `BulletListItem` can set its own. */
  tone?: BulletListTone;
  /** Sets the text size, the dot size and the space between items together. */
  size?: BulletListSize;
}

/** A bulleted `<ul>` with dots in a tone's color, for feature lists and short points. Put each point in a `BulletListItem`. */
export function BulletList({
  tone = "primary",
  size = "md",
  className,
  children,
  ...props
}: BulletListProps) {
  return (
    <BulletListContext value={{ tone, size }}>
      <ul
        /* The list. */
        data-slot="bullet-list"
        /* Safari/VoiceOver drop list semantics when list-style is none. */
        role="list"
        className={cn("flex list-none flex-col", SIZES[size].list, className)}
        {...props}
      >
        {children}
      </ul>
    </BulletListContext>
  );
}

/** BulletListItem's props, plus an `<li>`'s attributes. */
export interface BulletListItemProps extends ComponentProps<"li"> {
  /**
   * The dot's color for this item only.
   * @default The list's tone
   */
  tone?: BulletListTone;
}

/** One point in a `BulletList`: an `<li>` with a dot before its content, sized by the list. */
export function BulletListItem({
  tone,
  className,
  children,
  ...props
}: BulletListItemProps) {
  const list = useContext(BulletListContext);
  const sizes = SIZES[list.size];
  return (
    <li
      /* Each item. */
      data-slot="bullet-list-item"
      className={cn("flex items-start", sizes.item, className)}
      {...props}
    >
      {/* The dot is decoration — the list semantics already announce items. */}
      <span
        /* The dot before an item's content. */
        data-slot="bullet-list-item-indicator"
        aria-hidden="true"
        className={cn(
          "shrink-0 rounded-full",
          sizes.dot,
          FILL_TONES[tone ?? list.tone],
          /* forced-colors drops background colors, which would erase the marker. */
          "forced-colors:bg-[CanvasText]",
        )}
      />
      <span className="min-w-0">{children}</span>
    </li>
  );
}
