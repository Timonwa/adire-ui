"use client";

import { createContext, use } from "react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { FILL_TONE_CLASSES, type Size, type Tone } from "@/lib/utils/scales";

/** What marks each item: the browser's own bullets, numbers, and letters, a `dot` in the tone's color, or `none`. */
export const LIST_MARKERS = [
  "disc",
  "circle",
  "square",
  "dot",
  "decimal",
  "lower-alpha",
  "upper-alpha",
  "lower-roman",
  "upper-roman",
  "none",
] as const;
/** A value of `marker`. The numbered and lettered ones render an `<ol>`; the rest a `<ul>`. */
export type ListMarker = (typeof LIST_MARKERS)[number];
/** Where a dot or an icon sits against an item that wraps: beside its first line, or its middle. */
export const LIST_MARKER_ALIGNS = ["start", "center"] as const;
/** A value of `markerAlign`. */
export type ListMarkerAlign = (typeof LIST_MARKER_ALIGNS)[number];
/** The values of `tone`: the markers' color. `success` suits a list of what's included, and `danger` what isn't. */
export const LIST_TONES = [
  "primary",
  "neutral",
  "success",
  "danger",
] as const satisfies readonly Tone[];
/** A value of `tone`: the markers' color, such as `primary` or `success`. */
export type ListTone = (typeof LIST_TONES)[number];
/** A value of `size`: the text size, the marker size, and the space between items together, from `xs` to `3xl`. */
export type ListSize = Size;

const ORDERED: ReadonlySet<ListMarker> = new Set([
  "decimal",
  "lower-alpha",
  "upper-alpha",
  "lower-roman",
  "upper-roman",
]);

const MARKER_STYLES: Record<ListMarker, string> = {
  disc: "list-disc",
  circle: "list-[circle]",
  square: "list-[square]",
  dot: "list-none",
  decimal: "list-decimal",
  "lower-alpha": "list-[lower-alpha]",
  "upper-alpha": "list-[upper-alpha]",
  "lower-roman": "list-[lower-roman]",
  "upper-roman": "list-[upper-roman]",
  none: "list-none",
};

/* Text tones for the browser's markers and for icons, which are drawn in text color. */
const MARKER_TONES: Record<ListTone, string> = {
  primary: "marker:text-accent-text",
  neutral: "marker:text-muted",
  success: "marker:text-success-text",
  danger: "marker:text-danger-text",
};

const ICON_TONES: Record<ListTone, string> = {
  primary: "text-accent-text",
  neutral: "text-muted",
  success: "text-success-text",
  danger: "text-danger-text",
};

const SIZES: Record<ListSize, { list: string; item: string; dot: string }> = {
  xs: { list: "gap-1", item: "gap-2 text-xs", dot: "size-1.5" },
  sm: { list: "gap-1.5", item: "gap-2 text-sm", dot: "size-1.5" },
  md: { list: "gap-2", item: "gap-2.5 text-base", dot: "size-2" },
  lg: { list: "gap-2.5", item: "gap-3 text-lg", dot: "size-2.5" },
  xl: { list: "gap-3", item: "gap-3 text-xl", dot: "size-2.5" },
  "2xl": { list: "gap-3.5", item: "gap-3.5 text-2xl", dot: "size-3" },
  "3xl": { list: "gap-4", item: "gap-4 text-3xl", dot: "size-3.5" },
};

interface ListContextValue {
  marker: ListMarker;
  tone: ListTone;
  size: ListSize;
  icon: ReactNode;
  markerAlign: ListMarkerAlign;
}

const ListContext = createContext<ListContextValue>({
  marker: "disc",
  tone: "neutral",
  size: "md",
  icon: undefined,
  markerAlign: "start",
});

/** List's props, plus an `<ol>`'s attributes, such as `start` and `reversed` for a numbered list. */
export interface ListProps extends ComponentProps<"ol"> {
  /** What marks each item. A numbered or lettered marker renders an `<ol>`, which also takes `start` and `reversed`. */
  marker?: ListMarker;
  /** An icon before every item, such as a check mark for what an order includes, in place of `marker`. A `ListItem` can set its own. */
  icon?: ReactNode;
  /** The markers' color. A `ListItem` can set its own. */
  tone?: ListTone;
  /** Sets the text size, the marker size, and the space between items together. */
  size?: ListSize;
  /** Where a dot or an icon sits against an item that wraps onto more lines: beside its first line, or its middle. */
  markerAlign?: ListMarkerAlign;
}

/**
 * A bulleted, numbered, or plain list, with markers in a tone's color. Put each point
 * in a `ListItem`; nest a List inside one for sub-points.
 */
export function List({
  marker = "disc",
  icon,
  tone = "neutral",
  size = "md",
  markerAlign = "start",
  className,
  children,
  start,
  reversed,
  ...props
}: ListProps) {
  const ordered = ORDERED.has(marker);
  const drawn = marker === "dot" || marker === "none" || Boolean(icon);
  const Element = ordered ? "ol" : "ul";
  return (
    <ListContext value={{ marker, tone, size, icon, markerAlign }}>
      <Element
        /* The list. */
        data-slot="list"
        /* Safari/VoiceOver drop list semantics when list-style is none. */
        role={drawn ? "list" : undefined}
        {...(ordered && { start, reversed })}
        className={cn(
          "flex flex-col",
          icon ? "list-none" : MARKER_STYLES[marker],
          /* The browser's markers hang outside the text, so wrapped lines align. */
          !drawn && "ps-[1.5em]",
          MARKER_TONES[tone],
          SIZES[size].list,
          className,
        )}
        {...props}
      >
        {children}
      </Element>
    </ListContext>
  );
}

/** ListItem's props, plus an `<li>`'s attributes. */
export interface ListItemProps extends ComponentProps<"li"> {
  /**
   * An icon before this item only, in place of the list's marker or icon.
   * @default The list's icon
   */
  icon?: ReactNode;
  /**
   * The marker's color for this item only.
   * @default The list's tone
   */
  tone?: ListTone;
}

/** One point in a `List`: an `<li>` sized by the list, with the list's marker or its own icon. */
export function ListItem({
  icon,
  tone,
  className,
  children,
  ...props
}: ListItemProps) {
  const list = use(ListContext);
  const sizes = SIZES[list.size];
  const itemTone = tone ?? list.tone;
  const itemIcon = icon ?? list.icon;
  const showDot = !itemIcon && list.marker === "dot";

  if (!itemIcon && !showDot)
    return (
      <li
        /* Each item. */
        data-slot="list-item"
        className={cn(
          SIZES[list.size].item,
          tone && MARKER_TONES[tone],
          className,
        )}
        {...props}
      >
        {children}
      </li>
    );

  return (
    <li
      /* Each item. */
      data-slot="list-item"
      className={cn(
        "flex list-none",
        list.markerAlign === "center" ? "items-center" : "items-start",
        sizes.item,
        className,
      )}
      {...props}
    >
      {/* Decoration: the list semantics already announce each item. */}
      <span
        /* The dot or icon before an item's content. */
        data-slot="list-item-marker"
        aria-hidden="true"
        className={cn(
          /* One line tall, so a start-aligned marker centers on the first line. */
          "flex h-lh shrink-0 items-center",
          ICON_TONES[itemTone],
          "[&_svg]:size-[1em] [&_svg]:shrink-0",
        )}
      >
        {showDot ? (
          <span
            className={cn(
              "rounded-full",
              sizes.dot,
              FILL_TONE_CLASSES[itemTone],
              /* forced-colors drops background colors, which would erase the dot. */
              "forced-colors:bg-[CanvasText]",
            )}
          />
        ) : (
          itemIcon
        )}
      </span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}
