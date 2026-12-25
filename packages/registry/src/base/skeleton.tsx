import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** A value of `shape`: a line of text sized to the font, a circle or a rectangle. */
export type SkeletonShape = "text" | "circle" | "rect";

const SHAPES: Record<SkeletonShape, string> = {
  /* Slightly inset so stacked text lines read as lines, not a block. */
  text: "h-[1em] w-full rounded-sm",
  circle: "rounded-full",
  rect: "rounded-md",
};

/** Props for `Skeleton`: a `<div>`'s own props, plus the placeholder's shape. */
export interface SkeletonProps extends ComponentProps<"div"> {
  /** The placeholder's shape. `text` is one line as tall as the font; size `circle` and `rect` with `className`. */
  shape?: SkeletonShape;
  /** With `shape="text"`, the number of lines to stack, with the last one shorter. */
  lines?: number;
}

/**
 * A shimmering placeholder in the shape of content that's still loading. Size it with
 * `className`, such as `h-24 w-40`. It's hidden from screen readers, so mark the region
 * it fills with `aria-busy`.
 */
export function Skeleton({
  shape = "rect",
  lines,
  className,
  ...props
}: SkeletonProps) {
  if (shape === "text" && lines && lines > 1) {
    return (
      <div
        /* The placeholder, or the stack of lines with `lines`. */
        data-slot="skeleton"
        aria-hidden="true"
        className={cn("space-y-2", className)}
        {...props}
      >
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            className={cn("skeleton", SHAPES.text, i === lines - 1 && "w-4/5")}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      /* The placeholder, or the stack of lines with `lines`. */
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("skeleton", SHAPES[shape], className)}
      {...props}
    />
  );
}
