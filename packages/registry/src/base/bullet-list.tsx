"use client";

import type { ComponentProps } from "react";
import { createContext, useContext } from "react";
import { cn } from "@/lib/utils/cn";
import { FILL_TONES, type Size, type Tone } from "@/lib/utils/scales";

export type BulletListTone = Tone;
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

export interface BulletListProps extends ComponentProps<"ul"> {
  /** Dot color for the whole list; items can override per line. */
  tone?: BulletListTone;
  size?: BulletListSize;
}

/** Themed bulleted list with tone-colored dots — feature lists, benefit rows. */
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

export interface BulletListItemProps extends ComponentProps<"li"> {
  /** Overrides the list's tone for this line only. */
  tone?: BulletListTone;
}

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
      data-slot="bullet-list-item"
      className={cn("flex items-start", sizes.item, className)}
      {...props}
    >
      {/* The dot is decoration — the list semantics already announce items. */}
      <span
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
