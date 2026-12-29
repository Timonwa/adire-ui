import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
  LIVE_ROLES,
  RADIUS_CLASSES,
  type LiveLevel,
  type Radius,
  type Size,
} from "@/lib/utils/scales";
import { LiveText } from "@/ui/composites/live-shared";

/** The size steps a panel takes, from `xs` to `3xl`: its padding, gaps and text size together. */
export type StateSize = Size;

/** How the panel is drawn: `plain` with no box, `outline` with a border, or `dashed` for a region waiting to be filled. */
export const STATE_VARIANTS = ["plain", "outline", "dashed"] as const;
/** The `variant` prop's type: whether the panel draws a box, and which kind. */
export type StateVariant = (typeof STATE_VARIANTS)[number];

/** The corner steps a panel takes, from `none` to `full`, applied to the `outline` and `dashed` boxes. */
export type StateRadius = Radius;

/** The heading levels a panel title can take. Use 1 only when the panel is the whole page, as an error page is. */
export const STATE_HEADING_LEVELS = [1, 2, 3, 4, 5, 6] as const;
/** The `headingLevel` prop's type: the level the title takes as a heading. */
export type StateHeadingLevel = (typeof STATE_HEADING_LEVELS)[number];
/** How a screen reader announces the panel when it appears: `off`, `polite` or `assertive`. */
export type StateLive = LiveLevel;

/* Two gaps, not one: `gap` separates the media, the words and the actions, while
   `textGap` keeps the title and description reading as one paragraph. */
/** The classes for each size step: the padding, the gap between parts, the gap between title and description, and both text sizes. */
export const STATE_SIZE_CLASSES: Record<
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

/** The props EmptyState, LoadingState and ErrorState share, on top of the `<div>`'s own. */
export interface StatePanelProps extends Omit<ComponentProps<"div">, "title"> {
  /** An icon, spinner or illustration above the title, in place of the component's own. Size it to match `size`. */
  media?: ReactNode;
  /** The panel's lead line, rendered as a paragraph unless `headingLevel` makes it a heading. */
  title?: ReactNode;
  /**
   * Renders the title as a heading at this level, so it joins the outline screen reader
   * users move through. Set it only when nothing else heads the region the panel fills.
   */
  headingLevel?: StateHeadingLevel;
  /** The sentence under the title. Pass `null` to show the title alone. */
  description?: ReactNode;
  /** Buttons or links under the description, outside the announced region. */
  actions?: ReactNode;
  /**
   * The padding, gaps and text size together.
   * @default "md"
   */
  size?: StateSize;
  /**
   * Whether the panel draws a box around itself.
   * @default "plain"
   */
  variant?: StateVariant;
  /**
   * The box's corners, for the `outline` and `dashed` variants.
   * @default "lg"
   */
  radius?: StateRadius;
  /**
   * How a screen reader announces the title and description when the panel appears. Keep
   * `off` for a panel on the page at load, use `polite` when it replaces content, and
   * `assertive` only when it interrupts a task.
   * @default "off"
   */
  live?: StateLive;
}

/** Each part's `data-slot`, written by the component built on the panel, so each component owns its slots. */
export interface StatePanelSlots {
  /** The title's slot, for a host that shows a title. */
  title?: { "data-slot": string };
  /** The description's slot. */
  description: { "data-slot": string };
  /** The slot of the box holding the title and description. */
  text: { "data-slot": string };
  /** The actions row's slot, for a host that shows actions. */
  actions?: { "data-slot": string };
}

/**
 * The panel EmptyState, LoadingState and ErrorState are built on: media, title, description
 * and actions in one centered stack. Use one of those three; this keeps them alike.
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
  slots,
  ...props
}: StatePanelProps & {
  /** Each part's `data-slot`, named for the component built on the panel. */
  slots: StatePanelSlots;
}) {
  const sizes = STATE_SIZE_CLASSES[size];
  const Title = headingLevel ? (`h${headingLevel}` as const) : "p";

  const hasWords = Boolean(title || description);
  const text = (
    <>
      {title && (
        <Title
          {...slots.title}
          className={cn("font-semibold text-heading", sizes.title)}
        >
          {title}
        </Title>
      )}
      {description && (
        /* Capped for readability: a centered line running the full width
           of a table or grid is hard to track back to. */
        <p
          {...slots.description}
          className={cn("max-w-[46ch] text-muted", sizes.body)}
        >
          {description}
        </p>
      )}
    </>
  );

  return (
    <div
      className={cn(
        "flex flex-col",
        /* Always centered and full width: a panel standing in for content
				   fills the region it replaces, and every real one centers. */
        "items-center text-center",
        sizes.box,
        sizes.gap,
        VARIANTS[variant],
        variant !== "plain" && RADIUS_CLASSES[radius],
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
          {...slots.text}
          role={LIVE_ROLES[live]}
          className={cn("flex flex-col items-center", sizes.textGap)}
        >
          {live === "off" ? text : <LiveText>{text}</LiveText>}
        </div>
      )}
      {children}
      {actions && (
        <div
          {...slots.actions}
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {actions}
        </div>
      )}
    </div>
  );
}
