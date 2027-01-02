import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** The values of `orientation`: whether each term sits above its description or beside it. */
export const DESCRIPTION_LIST_ORIENTATIONS = [
  "vertical",
  "horizontal",
] as const;
/** A value of `orientation`: `vertical` stacks each term above its description; `horizontal` puts them side by side. */
export type DescriptionListOrientation =
  (typeof DESCRIPTION_LIST_ORIENTATIONS)[number];

/** One term and its description, for `items`. */
export interface DescriptionListEntry {
  /** The term, such as "Dyer". */
  term: ReactNode;
  /** What the term holds, such as "Adeola Lawal". */
  description: ReactNode;
}

/** DescriptionList's props, plus a `<dl>`'s attributes. */
export interface DescriptionListProps extends ComponentProps<"dl"> {
  /** The terms and their descriptions, for a list built from data. To set classes or attributes on one pair, pass `DescriptionListItem`s as children instead. */
  items?: readonly DescriptionListEntry[];
  /**
   * Whether each term sits above its description or beside it.
   * @default "vertical"
   */
  orientation?: DescriptionListOrientation;
  /** Draws a line between the pairs. */
  divided?: boolean;
}

/**
 * Pairs of terms and descriptions, such as an order's details, on a native `<dl>`. Pass
 * `items`, or `DescriptionListItem`s as children.
 */
export function DescriptionList({
  items,
  orientation = "vertical",
  divided = false,
  className,
  children,
  ...props
}: DescriptionListProps) {
  return (
    <dl
      /* The list of terms and descriptions. */
      data-slot="description-list"
      data-orientation={orientation}
      className={cn(
        "group/description-list grid gap-x-6 gap-y-3",
        /* Subgrid lines every term up in one column, however long each one is. */
        orientation === "horizontal" &&
          "grid-cols-[minmax(0,max-content)_minmax(0,1fr)]",
        divided && "divide-y divide-border [&>*]:pt-3 [&>*:first-child]:pt-0",
        className,
      )}
      {...props}
    >
      {items?.map((item, index) => (
        <DescriptionListItem key={index} term={item.term}>
          {item.description}
        </DescriptionListItem>
      ))}
      {children}
    </dl>
  );
}

/** DescriptionListItem's props, plus a `<div>`'s attributes. */
export interface DescriptionListItemProps extends ComponentProps<"div"> {
  /** The term, shown in a `<dt>`, such as "Dyer". */
  term: ReactNode;
  /** What the term holds, shown in a `<dd>`. */
  children?: ReactNode;
}

/** One term and its description, inside a DescriptionList. */
export function DescriptionListItem({
  term,
  className,
  children,
  ...props
}: DescriptionListItemProps) {
  return (
    <div
      /* One term and its description. */
      data-slot="description-list-item"
      className={cn(
        "grid gap-y-1 group-data-[orientation=horizontal]/description-list:col-span-2 group-data-[orientation=horizontal]/description-list:grid-cols-subgrid",
        className,
      )}
      {...props}
    >
      <dt
        /* The term. */
        data-slot="description-list-term"
        className="text-sm font-medium text-muted"
      >
        {term}
      </dt>
      <dd
        /* What the term holds. */
        data-slot="description-list-details"
        className="text-text"
      >
        {children}
      </dd>
    </div>
  );
}
