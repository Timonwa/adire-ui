import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** What marks each item: its number in a circle, or a small dot. An item's `icon` replaces either. */
export const TIMELINE_MARKERS = ["number", "dot"] as const;
/** A value of `marker`. */
export type TimelineMarker = (typeof TIMELINE_MARKERS)[number];

/** Timeline's props, plus every `<ol>` attribute. */
export interface TimelineProps extends ComponentProps<"ol"> {
  /** What marks each item: `number` for the steps of a how-to, `dot` for dated events. */
  marker?: TimelineMarker;
}

/**
 * Items in order, each with a marker joined to the next by a rule, beside content of your
 * own: the steps of a how-to, or events by date. No item is done or current; use Stepper
 * for a flow's progress. Each item numbers itself, so the list works from MDX.
 */
export function Timeline({
  marker = "number",
  className,
  ...props
}: TimelineProps) {
  return (
    <ol
      /* list-none drops the list role in Safari; the count is what a screen reader needs. */
      role="list"
      /* The ordered list of items. It takes `className`. */
      data-slot="timeline"
      data-marker={marker}
      /* A CSS counter numbers the items, so an item needs no index from its parent.
         No utility exists for counters. */
      className={cn("list-none ps-0 [counter-reset:timeline-item]", className)}
      {...props}
    />
  );
}

/** TimelineItem's props, plus every `<li>` attribute, with the item's content as `children`. */
export interface TimelineItemProps extends ComponentProps<"li"> {
  /** An icon in the marker's circle for this item, in place of its number or dot, such as a tick. */
  icon?: ReactNode;
}

/** One item of a `Timeline`: its marker, joined to the next by a rule, beside your content. */
export function TimelineItem({
  icon,
  className,
  children,
  ...props
}: TimelineItemProps) {
  return (
    <li
      /* One item, with its marker, its content and the rule joining it to the next. */
      data-slot="timeline-item"
      className={cn(
        "group/timeline-item relative mt-0 ps-11 pb-12 [counter-increment:timeline-item] last:pb-0 sm:ps-12",
        className,
      )}
      {...props}
    >
      {/* Hidden, since the list already gives its count and position. */}
      <span
        aria-hidden="true"
        /* An item's marker: its number, a dot or its icon. */
        data-slot="timeline-marker"
        className={cn(
          "absolute start-0 top-0 flex size-8 items-center justify-center rounded-full border border-border-strong bg-surface-raised text-sm font-semibold text-heading [&_svg]:size-4",
          icon
            ? "before:content-none"
            : /* The dot: small and filled, with no number. */
              "before:content-[counter(timeline-item)] in-data-[marker=dot]:start-2.5 in-data-[marker=dot]:top-1.5 in-data-[marker=dot]:size-3 in-data-[marker=dot]:bg-border-strong in-data-[marker=dot]:before:content-none forced-colors:in-data-[marker=dot]:bg-[CanvasText]",
        )}
      >
        {icon}
      </span>
      <span
        aria-hidden="true"
        /* The rule joining an item's marker to the next one's. */
        data-slot="timeline-rule"
        className="absolute start-4 top-9 bottom-0 w-px bg-border in-data-[marker=dot]:top-5 group-last/timeline-item:hidden"
      />
      {/* The first child sits level with the marker; the rest keep a steady gap. */}
      <div
        /* The box holding an item's content. */
        data-slot="timeline-content"
        className="[&>*+*]:mt-2 [&>:first-child]:mt-0"
      >
        {children}
      </div>
    </li>
  );
}
