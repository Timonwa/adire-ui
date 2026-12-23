import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
  LIVE_ROLES,
  RADII,
  type Live,
  type Radius,
  type Size,
} from "@/lib/utils/scales";
import { LiveText } from "@/ui/components/live-shared";

export type StateSize = Size;

/** How the panel is drawn: nothing, a box, or a box waiting to be filled. */
export const STATE_VARIANTS = ["plain", "outline", "dashed"] as const;
export type StateVariant = (typeof STATE_VARIANTS)[number];

export type StateRadius = Radius;

/** The heading levels a panel title may take; h1 only when the panel is the page, as an error page is. */
export const STATE_HEADING_LEVELS = [1, 2, 3, 4, 5, 6] as const;
export type StateHeadingLevel = (typeof STATE_HEADING_LEVELS)[number];
/** How assertively a screen reader interrupts when the panel appears. */
export type StateLive = Live;

/* Two gaps, not one: `gap` separates the media, the words and the actions, while
   `textGap` keeps the title and description reading as one paragraph. */
export const STATE_SIZES: Record<
  StateSize,
  { box: string; gap: string; textGap: string; title: string; body: string }
> = {
  xs: {
    box: "p-3",
    gap: "gap-2",
    textGap: "gap-1",
    title: "text-sm",
    body: "text-xs",
  },
  sm: {
    box: "p-4",
    gap: "gap-3",
    textGap: "gap-1",
    title: "text-base",
    body: "text-sm",
  },
  md: {
    box: "p-6",
    gap: "gap-4",
    textGap: "gap-1.5",
    title: "text-lg",
    body: "text-sm",
  },
  lg: {
    box: "p-8",
    gap: "gap-5",
    textGap: "gap-2",
    title: "text-xl",
    body: "text-base",
  },
  xl: {
    box: "p-10",
    gap: "gap-6",
    textGap: "gap-2",
    title: "text-2xl",
    body: "text-base",
  },
  "2xl": {
    box: "p-12",
    gap: "gap-7",
    textGap: "gap-2.5",
    title: "text-3xl",
    body: "text-lg",
  },
  "3xl": {
    box: "p-16",
    gap: "gap-8",
    textGap: "gap-3",
    title: "text-4xl",
    body: "text-lg",
  },
};

const VARIANTS: Record<StateVariant, string> = {
  plain: "",
  outline: "border border-border",
  dashed: "border border-dashed border-border",
};

export interface StatePanelProps extends Omit<ComponentProps<"div">, "title"> {
  /** Icon, spinner or illustration above the title. Size it to the panel's size. */
  media?: ReactNode;
  title?: ReactNode;
  /**
   * Promotes the title into a real heading, putting it in the outline a screen
   * reader navigates by. Set it when the panel is the page or the section and
   * nothing else heads it; leave it unset inside a section that already has a
   * heading, or every empty list adds another entry to that outline.
   */
  headingLevel?: StateHeadingLevel;
  description?: ReactNode;
  /** Buttons or links under the description. */
  actions?: ReactNode;
  size?: StateSize;
  variant?: StateVariant;
  radius?: StateRadius;
  /**
   * Announcement behavior. Keep "off" when the panel is already on the page at
   * load — a live region there announces nothing. Use "polite" when it replaces
   * content after a fetch, "assertive" only when it interrupts a task.
   */
  live?: StateLive;
}

/**
 * The shape EmptyState, LoadingState and ErrorState share: media, title,
 * description and actions in one stack. Reach for one of those instead — this is
 * the seam that keeps the three from drifting apart.
 */
export function StatePanel({
  media,
  title,
  headingLevel,
  description,
  actions,
  size = "md",
  variant = "plain",
  radius = "lg",
  live = "off",
  className,
  children,
  ...props
}: StatePanelProps) {
  const sizes = STATE_SIZES[size];
  const Title = headingLevel ? (`h${headingLevel}` as const) : "p";

  const hasWords = Boolean(title || description);
  const text = (
    <>
      {title && (
        <Title
          data-slot="state-panel-title"
          className={cn("font-semibold text-heading", sizes.title)}
        >
          {title}
        </Title>
      )}
      {description && (
        /* Capped for readability — a centered line running the full width
           of a table or grid is hard to track back to. */
        <p
          data-slot="state-panel-description"
          className={cn("max-w-[46ch] text-muted", sizes.body)}
        >
          {description}
        </p>
      )}
    </>
  );

  return (
    <div
      data-slot="state-panel"
      className={cn(
        "flex flex-col",
        /* Always centered and full width: a panel standing in for content
				   fills the region it replaces, and every real one centers. */
        "items-center text-center",
        sizes.box,
        sizes.gap,
        VARIANTS[variant],
        variant !== "plain" && RADII[radius],
        className,
      )}
      {...props}
    >
      {media}
      {/* Only the words are the live region, so the actions and `children` (ErrorState's
          details and its Copied status) aren't read with them. An announcing panel fills
          them in after the region mounts, so screen readers hear them (4.1.3). */}
      {hasWords && (
        <div
          data-slot="state-panel-text"
          role={LIVE_ROLES[live]}
          className={cn("flex flex-col items-center", sizes.textGap)}
        >
          {live === "off" ? text : <LiveText>{text}</LiveText>}
        </div>
      )}
      {children}
      {actions && (
        <div
          data-slot="state-panel-actions"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {actions}
        </div>
      )}
    </div>
  );
}
