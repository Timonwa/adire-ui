import { useId } from "react";
import type { ComponentProps, ReactNode, ToggleEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { AccordionTrigger } from "@/ui/composites/accordion-trigger";
import {
  BORDER_TONE_CLASSES,
  LABEL_TONE_CLASSES,
  MESSAGE_TONE_CLASSES,
  RADIUS_CLASSES,
  type Radius,
  type Size,
  DISCLOSURE_ARROW,
  FORCED_COLORS_CONTROL_EDGE,
  HEADING_RESET,
} from "@/lib/utils/scales";

/** The values of `variant`: how the panels are set apart. */
export const ACCORDION_VARIANTS = ["plain", "outline", "separated"] as const;
/** A value of `variant`: `plain` draws a line between panels, `outline` adds one border around them all, and `separated` tints each panel on its own. */
export type AccordionVariant = (typeof ACCORDION_VARIANTS)[number];
/** A value of `size`: the padding and text size together, from `xs` to `3xl`. */
export type AccordionSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type AccordionRadius = Radius;
/** A value of `headingLevel`: the level of each panel's title heading. It starts at 2, since the page title is the `<h1>`. */
export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

/* A closed item is only its header, which is pressed, so it takes a hover; an open one
   takes none, so the hover can't flicker off as the pointer moves into the text. */
const VARIANTS: Record<AccordionVariant, { panel: string; summary: string }> = {
  plain: {
    panel: "text-text not-open:has-[>summary:hover]:bg-neutral-soft",
    summary: "text-text",
  },
  outline: {
    panel: `${LABEL_TONE_CLASSES.outline.neutral} not-open:has-[>summary:hover]:bg-neutral-soft`,
    summary: "text-text",
  },
  separated: {
    panel: `${MESSAGE_TONE_CLASSES.soft.primary} not-open:has-[>summary:hover]:bg-accent-soft-hover`,
    summary: "text-accent-text",
  },
};

/* Summary and content share the inline padding so the two edges line up; the
   content's block padding is top-0 to sit tight under the heading it belongs to. */
const SIZES: Record<
  AccordionSize,
  { summary: string; content: string; gap: string }
> = {
  xs: {
    summary: "px-2.5 py-2 text-xs",
    content: "px-2.5 pb-2 text-xs",
    gap: "gap-1.5",
  },
  sm: {
    summary: "px-3 py-2.5 text-sm",
    content: "px-3 pb-2.5 text-sm",
    gap: "gap-2",
  },
  md: {
    summary: "px-4 py-3 text-sm",
    content: "px-4 pb-3 text-sm",
    gap: "gap-2",
  },
  lg: {
    summary: "px-4 py-3.5 text-base",
    content: "px-4 pb-3.5 text-base",
    gap: "gap-2.5",
  },
  xl: {
    summary: "px-5 py-4 text-base",
    content: "px-5 pb-4 text-base",
    gap: "gap-3",
  },
  "2xl": {
    summary: "px-6 py-5 text-lg",
    content: "px-6 pb-5 text-lg",
    gap: "gap-3.5",
  },
  "3xl": {
    summary: "px-7 py-6 text-xl",
    content: "px-7 pb-6 text-xl",
    gap: "gap-4",
  },
};

/** The look props an Accordion and each of its panels share. */
export interface AccordionAxes {
  /** How the panels are set apart: `plain` draws a line between them, `outline` adds one border around them all, and `separated` tints each one with a gap between. */
  variant?: AccordionVariant;
  /** Sets the padding and text size of the title and the content together. */
  size?: AccordionSize;
  /** The corners of each `separated` panel, or of the border around an `outline` accordion. `plain` has none. */
  radius?: AccordionRadius;
}

/** AccordionItem's props, plus a `<details>`'s attributes. */
export interface AccordionItemProps
  extends Omit<ComponentProps<"details">, "title">, AccordionAxes {
  /** The panel's title, shown whether the panel is open or closed. */
  title: ReactNode;
  /** The level of the title's heading, which sits inside the `<summary>` so screen readers list it with the page's headings. Match it to your page outline. */
  headingLevel?: AccordionHeadingLevel;
  /** Opens the panel on first render, when `open` isn't passed. After that the browser keeps the open state. */
  defaultOpen?: boolean;
  /** Whether the panel is open, for a panel you control. The panel follows it each time it changes; pass the new state back from `onOpenChange`. */
  open?: boolean;
  /** Called with the new state when the reader opens or closes the panel. Pass it from a client component. */
  onOpenChange?: (open: boolean) => void;
  /** Keeps the panel in place but stops the reader opening or closing it. */
  disabled?: boolean;
  /**
   * The icon at the end of the title, in place of the chevron. It turns upside down while the panel is open.
   * @default A chevron pointing down
   */
  chevron?: ReactNode;
  /**
   * Groups the panels that share it, so opening one closes the others, through the
   * `<details>` `name` attribute. A browser without support lets several stay open.
   */
  name?: string;
}

/**
 * One panel that opens and closes, built on `<details>` and `<summary>`, so the browser
 * gives it its keyboard support, focus and expanded state. Use it in place of `Accordion`
 * when a panel needs its own markup.
 */
export function AccordionItem({
  title,
  headingLevel = 3,
  defaultOpen = false,
  open,
  onOpenChange,
  disabled = false,
  chevron,
  onToggle,
  variant = "separated",
  size = "md",
  radius = "lg",
  name,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const Heading = `h${headingLevel}` as const;
  const styles = VARIANTS[variant];
  const summaryContent = (
    <>
      {/* Inherits both — an h3's scale and --color-heading fight the axes. */}
      <Heading
        /* The title, a heading at `headingLevel`. */
        data-slot="accordion-title"
        className={`${HEADING_RESET} font-medium`}
      >
        {title}
      </Heading>
      {/* A down chevron rotating to up is direction-neutral, so it needs no
    				    RTL mirroring — unlike the sideways chevron accordions often use. */}
      <span
        /* The chevron, which points down while the panel is closed and up while it's open. */
        data-slot="accordion-icon"
        aria-hidden="true"
        className={`${DISCLOSURE_ARROW} inline-flex size-[1.25em] [&>svg]:size-full`}
      >
        {chevron ?? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        )}
      </span>
    </>
  );
  const summaryClasses = cn(
    "flex cursor-pointer list-none items-center justify-between",
    disabled && "cursor-not-allowed opacity-60",
    /* Suppressed only because the panel above draws the ring instead. */
    "focus-visible:outline-none",
    "[&::-webkit-details-marker]:hidden",
    styles.summary,
    SIZES[size].summary,
    SIZES[size].gap,
  );
  /* Attached only when asked for, so a server component can still render the panel. */
  const handleToggle =
    onOpenChange || onToggle
      ? (event: ToggleEvent<HTMLDetailsElement>) => {
          onToggle?.(event);
          onOpenChange?.(event.currentTarget.open);
        }
      : undefined;

  return (
    <details
      /* One panel: the `<details>` holding the trigger and the content. */
      data-slot="accordion-item"
      name={name}
      open={open ?? defaultOpen}
      onToggle={handleToggle}
      data-disabled={disabled || undefined}
      className={cn(
        "group details-reveal overflow-hidden transition-colors duration-fast",
        /* Ring on the panel, not the summary: overflow-hidden would crop a
				   ring drawn inside it to a sliver. */
        "has-[>summary:focus-visible]:outline-2 has-[>summary:focus-visible]:outline-border-focus",
        /* Inside the edge where panels touch, or the next one and the frame would cover it. */
        variant === "separated"
          ? "has-[>summary:focus-visible]:outline-offset-2"
          : "has-[>summary:focus-visible]:-outline-offset-2",
        styles.panel,
        variant !== "plain" && RADIUS_CLASSES[radius],
        /* forced-colors strips backgrounds; the edge keeps the panel legible. */
        variant === "separated" && FORCED_COLORS_CONTROL_EDGE,
        className,
      )}
      {...props}
    >
      {/* summary must be the FIRST child or the browser invents its own
			    "Details" toggle; the heading goes inside it, for the heading list. */}
      {disabled ? (
        <AccordionTrigger className={summaryClasses}>
          {summaryContent}
        </AccordionTrigger>
      ) : (
        <summary
          /* The `<summary>` the reader presses to open and close the panel. */
          data-slot="accordion-trigger"
          className={summaryClasses}
        >
          {summaryContent}
        </summary>
      )}
      <div
        /* The panel's content, shown while it's open. */
        data-slot="accordion-content"
        className={cn(SIZES[size].content)}
      >
        {children}
      </div>
    </details>
  );
}

/** One panel in `Accordion`'s `items`. */
export interface AccordionEntry {
  /** A unique id within the accordion, used as the panel's React key. */
  id: string;
  /** The panel's title, shown whether the panel is open or closed. */
  title: ReactNode;
  /** What the panel shows while it's open. */
  content: ReactNode;
  /** Opens this panel on first render. */
  defaultOpen?: boolean;
  /** Keeps this panel in place but stops the reader opening or closing it. */
  disabled?: boolean;
}

/** Accordion's props, plus a `<div>`'s attributes. */
export interface AccordionProps
  extends Omit<ComponentProps<"div">, "children">, AccordionAxes {
  /** The panels, in the order they show. */
  items: AccordionEntry[];
  /** The level of every panel's title heading. Match it to your page outline. */
  headingLevel?: AccordionHeadingLevel;
  /**
   * Lets only one panel open at a time, through the `<details>` `name` attribute. Each
   * accordion makes its own name, so two on a page never close each other's panels.
   */
  exclusive?: boolean;
  /**
   * The icon at the end of every title, in place of the chevron.
   * @default A chevron pointing down
   */
  chevron?: ReactNode;
}

/**
 * A stack of panels that open and close, built from `items`. It uses no context and
 * no client JavaScript, so a server component can render it.
 */
export function Accordion({
  items,
  headingLevel = 3,
  exclusive = false,
  chevron,
  variant = "separated",
  size = "md",
  radius = "lg",
  className,
  ...props
}: AccordionProps) {
  const groupName = useId();
  return (
    <div
      /* The stack holding every panel. */
      data-slot="accordion"
      className={cn(
        "flex flex-col",
        variant === "separated" ? "gap-2" : "divide-y divide-border",
        variant === "outline" &&
          cn(
            `overflow-hidden ${BORDER_TONE_CLASSES.neutral}`,
            RADIUS_CLASSES[radius],
          ),
        className,
      )}
      {...props}
    >
      {items.map(({ id, title, content, defaultOpen, disabled }) => (
        <AccordionItem
          key={id}
          title={title}
          headingLevel={headingLevel}
          defaultOpen={defaultOpen}
          disabled={disabled}
          chevron={chevron}
          name={exclusive ? groupName : undefined}
          /* The stack draws the one border, so its panels draw none. */
          variant={variant === "outline" ? "plain" : variant}
          size={size}
          radius={radius}
        >
          {content}
        </AccordionItem>
      ))}
    </div>
  );
}
