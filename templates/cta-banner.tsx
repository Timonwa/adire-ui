import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Card, type CardAxes } from "@/ui/components/card";

export type CtaBannerAlign = "start" | "center";
/** h1 is the page title — a banner heading never outranks it. */
export type CtaBannerHeadingLevel = 2 | 3 | 4 | 5 | 6;

const SIZES: Record<
  NonNullable<CardAxes["size"]>,
  { title: string; description: string }
> = {
  xs: { title: "text-sm", description: "text-xs" },
  sm: { title: "text-base", description: "text-sm" },
  md: { title: "text-lg", description: "text-sm" },
  lg: { title: "text-xl", description: "text-base" },
  xl: { title: "text-2xl", description: "text-base" },
  "2xl": { title: "text-3xl", description: "text-lg" },
  "3xl": { title: "text-4xl", description: "text-lg" },
};

export interface CtaBannerProps
  extends CardAxes, Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or links. One primary action, at most one secondary. */
  actions?: ReactNode;
  headingLevel?: CtaBannerHeadingLevel;
  /** Row keeps the actions beside the text; center stacks and centers. */
  align?: CtaBannerAlign;
  /** Adds the slow ambient glow behind the band. */
  gradient?: boolean;
  /** Illustration at the reading end, hidden from assistive tech by the caller. */
  media?: ReactNode;
}

/**
 * Promotional band — heading, supporting line, and the actions that follow from
 * it. Built on Card, so the surface, padding and radius vocabulary is the same
 * one every other panel uses.
 */
export function CtaBanner({
  title,
  description,
  actions,
  headingLevel = 2,
  align = "start",
  gradient = false,
  media,
  variant = "soft",
  tone = "primary",
  size = "md",
  radius = "lg",
  elevation = "none",
  className,
  ...props
}: CtaBannerProps) {
  const Heading = `h${headingLevel}` as const;
  const sizes = SIZES[size];
  const centered = align === "center";

  return (
    <Card
      data-slot="cta-banner"
      as="section"
      variant={variant}
      tone={tone}
      size={size}
      radius={radius}
      elevation={elevation}
      className={cn(gradient && "ambient-gradient", className)}
      {...props}
    >
      <div
        className={cn(
          "flex gap-4",
          centered
            ? "flex-col items-center text-center"
            : "flex-wrap items-center justify-between",
        )}
      >
        <div
          className={cn(
            "flex min-w-0 flex-col gap-1.5",
            /* basis, not just flex-1: without a floor the text crushes to one
						   word per line instead of letting the actions wrap below it. */
            centered ? "items-center" : "flex-1 basis-72",
          )}
        >
          <Heading
            data-slot="cta-banner-title"
            /* Inherits the tone's color; the size axis owns the scale. */
            className={cn("font-semibold text-inherit", sizes.title)}
          >
            {title}
          </Heading>
          {description && (
            /* Full color: faded to 90% it dropped below 4.5:1 on a tint, and the contrast
						   check reads tokens, so it can't see opacity. */
            <p data-slot="cta-banner-description" className={sizes.description}>
              {description}
            </p>
          )}
        </div>

        {media && (
          <div data-slot="cta-banner-media" className="shrink-0">
            {media}
          </div>
        )}

        {actions && (
          <div
            data-slot="cta-banner-actions"
            className={cn(
              "flex flex-wrap items-center gap-2",
              centered ? "justify-center" : "shrink-0",
            )}
          >
            {actions}
          </div>
        )}
      </div>
    </Card>
  );
}
