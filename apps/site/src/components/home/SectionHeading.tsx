import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A landing section's heading: plain words, then the one the design sets in the accent serif. */
export function SectionHeading({
  children,
  accent,
  after = ".",
  className,
}: {
  children: ReactNode;
  accent: string;
  after?: string;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-balance text-heading lg:text-5xl",
        className,
      )}
    >
      {children}{" "}
      <span className="font-serif font-normal italic text-accent-text">
        {accent}
      </span>
      {after}
    </h2>
  );
}
