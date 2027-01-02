import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { RADIUS_CLASSES, type Radius } from "@/lib/utils/scales";

/** The values of `shape`: a rectangle, a line of text as tall as the font, or a circle. */
export const SKELETON_SHAPES = ["rect", "text", "circle"] as const;
/** A value of `shape`: `rect`, `text`, or `circle`. */
export type SkeletonShape = (typeof SKELETON_SHAPES)[number];
/** A value of `radius`: the placeholder's corners, from `none` to `full`. */
export type SkeletonRadius = Radius;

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
  /** With `shape="text"`, the number of lines to stack. The last one is shorter. */
  lines?: number;
  /** The placeholder's corners, in place of the ones its shape comes with. */
  radius?: SkeletonRadius;
  /**
   * Whether the shimmer moves. Turn it off for a quieter placeholder; under reduced motion it holds still either way.
   * @default true
   */
  animated?: boolean;
  /**
   * With `children`, shows the placeholder in the content's shape while `true`, then the content.
   * @default true
   */
  loading?: boolean;
  /** The content that's loading. While `loading`, it's hidden but keeps its size, so the placeholder takes its exact shape. */
  children?: ReactNode;
}

/**
 * A shimmering placeholder in the shape of content that's still loading. Size it with
 * `className`, such as `h-24 w-40`, or wrap the content and toggle `loading`. It's hidden
 * from screen readers, so mark the region it fills with `aria-busy`.
 */
export function Skeleton({
  shape = "rect",
  lines,
  radius,
  animated = true,
  loading = true,
  className,
  children,
  ...props
}: SkeletonProps) {
  /* `animate-none` over the skeleton utility's shimmer, for a still placeholder. */
  const stillness = !animated && "animate-none";
  const corners = radius ? RADIUS_CLASSES[radius] : undefined;

  if (children !== undefined) {
    if (!loading) return <>{children}</>;
    return (
      <div
        /* The placeholder, or the stack of lines with `lines`. */
        data-slot="skeleton"
        aria-hidden="true"
        className={cn("skeleton", SHAPES[shape], stillness, corners, className)}
        {...props}
      >
        {/* Invisible, not removed: it gives the placeholder its size and can't be focused. */}
        <div className="invisible">{children}</div>
      </div>
    );
  }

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
            className={cn(
              "skeleton",
              SHAPES.text,
              stillness,
              corners,
              i === lines - 1 && "w-4/5",
            )}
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
      className={cn("skeleton", SHAPES[shape], stillness, corners, className)}
      {...props}
    />
  );
}
