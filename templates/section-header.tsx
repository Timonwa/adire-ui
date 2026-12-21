import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export type SectionHeaderSize =
  "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type SectionHeaderAlign = "start" | "center";
/** What a section may use: h1 belongs to the page, not a section within it. */
export type SectionHeadingLevel = 2 | 3 | 4 | 5 | 6;
/** Includes 1 for page-header, which is the one header that owns the page title. */
export type HeadingLevel = 1 | SectionHeadingLevel;

const SIZES: Record<
  SectionHeaderSize,
  { title: string; description: string; gap: string }
> = {
  xs: { title: "text-sm", description: "text-xs", gap: "gap-0.5" },
  sm: { title: "text-base", description: "text-sm", gap: "gap-1" },
  md: { title: "text-lg", description: "text-sm", gap: "gap-1" },
  lg: { title: "text-xl", description: "text-base", gap: "gap-1.5" },
  xl: { title: "text-2xl", description: "text-base", gap: "gap-2" },
  "2xl": { title: "text-3xl", description: "text-lg", gap: "gap-2" },
  "3xl": { title: "text-4xl", description: "text-lg", gap: "gap-2.5" },
};

export interface SectionHeaderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title"
> {
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or links for this section — "Add member", "View all". */
  actions?: ReactNode;
  /** Small line above the title: a count, a category, an eyebrow. */
  overline?: ReactNode;
  headingLevel?: HeadingLevel;
  size?: SectionHeaderSize;
  align?: SectionHeaderAlign;
  /** Rule under the header, for sections that need separating. */
  divided?: boolean;
}

/**
 * Heading, supporting line and the actions that belong to one section. The
 * heading is real and its level is yours to set, so a page keeps one outline
 * instead of a wall of same-sized bold text.
 *
 * For the top of a whole page, with a trail above it, use page-header.
 */
export function SectionHeader({
  title,
  description,
  actions,
  overline,
  headingLevel = 2,
  size = "md",
  align = "start",
  divided = false,
  className,
  ...props
}: SectionHeaderProps) {
  const Heading = `h${headingLevel}` as const;
  const sizes = SIZES[size];
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex gap-4",
        centered
          ? "flex-col items-center text-center"
          : "flex-wrap items-end justify-between",
        divided && "border-b border-border pb-3",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "flex min-w-0 flex-col",
          sizes.gap,
          centered ? "items-center" : "flex-1 basis-64",
        )}
      >
        {overline && (
          <p className="font-medium text-sm text-nav-item uppercase tracking-wide">
            {overline}
          </p>
        )}
        <Heading className={cn("font-semibold", sizes.title)}>{title}</Heading>
        {description && (
          <p className={cn("text-muted", sizes.description)}>{description}</p>
        )}
      </div>

      {actions && (
        <div
          className={cn(
            "flex flex-wrap items-center gap-2",
            centered ? "justify-center" : "shrink-0",
          )}
        >
          {actions}
        </div>
      )}
    </div>
  );
}
