import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export type SkeletonShape = "text" | "circle" | "rect";

const SHAPES: Record<SkeletonShape, string> = {
  /* Slightly inset so stacked text lines read as lines, not a block. */
  text: "h-[1em] w-full rounded-sm",
  circle: "rounded-full",
  rect: "rounded-md",
};

export interface SkeletonProps extends ComponentProps<"div"> {
  shape?: SkeletonShape;
  /** Text-shape only: renders n stacked lines, the last one shorter. */
  lines?: number;
}

/**
 * Loading placeholder over the shimmer utility. Size it with className
 * (w-40 h-24, size-12 for circles); text shape sizes itself to the font.
 * Hidden from screen readers — announce loading on the region (aria-busy),
 * not on every bone.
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
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("skeleton", SHAPES[shape], className)}
      {...props}
    />
  );
}
