import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { RADII, type Radius, type Size, type Tone } from "@/lib/utils/scales";

export type AccordionVariant = "solid" | "soft" | "outline";
export type AccordionTone = Tone;
export type AccordionSize = Size;
export type AccordionRadius = Radius;
/** h1 is the page title — a panel heading never outranks it. */
export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

/* Same variant × tone language as Badge and Card — a panel is read, not pressed,
   so it gets the three passive variants. A closed item is only its header, which is
   pressed, so it takes Button's hover for the same variant; an open one takes none, so
   the hover can't flicker off as the pointer moves from the header into the text. */
const VARIANTS: Record<
  AccordionVariant,
  Record<AccordionTone, { panel: string; summary: string }>
> = {
  solid: {
    primary: {
      panel:
        "bg-accent text-on-accent not-open:has-[>summary:hover]:bg-accent-strong",
      summary: "text-on-accent",
    },
    secondary: {
      panel:
        "bg-secondary text-on-secondary not-open:has-[>summary:hover]:bg-secondary-strong",
      summary: "text-on-secondary",
    },
    neutral: {
      panel:
        "bg-neutral-tone text-on-neutral not-open:has-[>summary:hover]:bg-neutral-strong",
      summary: "text-on-neutral",
    },
    success: {
      panel:
        "bg-success text-on-success not-open:has-[>summary:hover]:bg-success-strong",
      summary: "text-on-success",
    },
    warning: {
      panel:
        "bg-warning text-on-warning not-open:has-[>summary:hover]:bg-warning-strong",
      summary: "text-on-warning",
    },
    danger: {
      panel:
        "bg-danger text-on-danger not-open:has-[>summary:hover]:bg-danger-strong",
      summary: "text-on-danger",
    },
    info: {
      panel:
        "bg-info text-on-info not-open:has-[>summary:hover]:bg-info-strong",
      summary: "text-on-info",
    },
  },
  soft: {
    primary: {
      panel:
        "bg-accent-soft text-text not-open:has-[>summary:hover]:bg-accent-soft-hover",
      summary: "text-accent-text",
    },
    secondary: {
      panel:
        "bg-secondary-soft text-text not-open:has-[>summary:hover]:bg-secondary-soft-hover",
      summary: "text-secondary-text",
    },
    neutral: {
      panel:
        "bg-neutral-soft text-text not-open:has-[>summary:hover]:bg-neutral-soft-hover",
      summary: "text-text",
    },
    success: {
      panel:
        "bg-success-soft text-text not-open:has-[>summary:hover]:bg-success-soft-hover",
      summary: "text-success-text",
    },
    warning: {
      panel:
        "bg-warning-soft text-text not-open:has-[>summary:hover]:bg-warning-soft-hover",
      summary: "text-warning-text",
    },
    danger: {
      panel:
        "bg-danger-soft text-text not-open:has-[>summary:hover]:bg-danger-soft-hover",
      summary: "text-danger-text",
    },
    info: {
      panel:
        "bg-info-soft text-text not-open:has-[>summary:hover]:bg-info-soft-hover",
      summary: "text-info-text",
    },
  },
  outline: {
    primary: {
      panel:
        "border border-accent text-text not-open:has-[>summary:hover]:bg-accent-soft",
      summary: "text-accent-text",
    },
    secondary: {
      panel:
        "border border-secondary text-text not-open:has-[>summary:hover]:bg-secondary-soft",
      summary: "text-secondary-text",
    },
    neutral: {
      panel:
        "border border-border-strong text-text not-open:has-[>summary:hover]:bg-neutral-soft",
      summary: "text-text",
    },
    success: {
      panel:
        "border border-success text-text not-open:has-[>summary:hover]:bg-success-soft",
      summary: "text-success-text",
    },
    warning: {
      panel:
        "border border-warning-border text-text not-open:has-[>summary:hover]:bg-warning-soft",
      summary: "text-warning-text",
    },
    danger: {
      panel:
        "border border-danger text-text not-open:has-[>summary:hover]:bg-danger-soft",
      summary: "text-danger-text",
    },
    info: {
      panel:
        "border border-info text-text not-open:has-[>summary:hover]:bg-info-soft",
      summary: "text-info-text",
    },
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

interface AccordionAxes {
  variant?: AccordionVariant;
  tone?: AccordionTone;
  size?: AccordionSize;
  radius?: AccordionRadius;
}

export interface AccordionItemProps
  extends Omit<ComponentProps<"details">, "title">, AccordionAxes {
  /** The always-visible heading text. */
  title: ReactNode;
  /** Rendered inside the summary's heading, so screen readers can jump to it. */
  headingLevel?: AccordionHeadingLevel;
  /** Open on first render — uncontrolled, like the native attribute. */
  defaultOpen?: boolean;
  /**
   * Shared name that makes a group mutually exclusive: opening one closes the
   * others, natively. Browsers without support just allow several open at once.
   */
  name?: string;
}

/**
 * One disclosure panel, built on `<details>`/`<summary>`. The element gives us
 * keyboard operation, focus, and the expanded/collapsed announcement for free —
 * an ARIA reimplementation would be more code and worse.
 */
export function AccordionItem({
  title,
  headingLevel = 3,
  defaultOpen = false,
  variant = "soft",
  tone = "primary",
  size = "md",
  radius = "lg",
  name,
  className,
  children,
  ...props
}: AccordionItemProps) {
  const Heading = `h${headingLevel}` as const;
  const styles = VARIANTS[variant][tone];

  return (
    <details
      data-slot="accordion-item"
      name={name}
      open={defaultOpen}
      className={cn(
        "group details-reveal overflow-hidden transition-colors duration-fast",
        /* Ring on the panel, not the summary: overflow-hidden would crop a
				   ring drawn inside it to a sliver. */
        "has-[>summary:focus-visible]:outline-2 has-[>summary:focus-visible]:outline-offset-2 has-[>summary:focus-visible]:outline-border-focus",
        styles.panel,
        RADII[radius],
        /* forced-colors strips backgrounds; the edge keeps the panel legible. */
        "forced-colors:border forced-colors:border-[ButtonBorder]",
        className,
      )}
      {...props}
    >
      {/* summary must be the FIRST child or the browser invents its own
			    "Details" toggle; the heading goes inside it, for the heading list. */}
      <summary
        data-slot="accordion-trigger"
        className={cn(
          "flex cursor-pointer list-none items-center justify-between",
          /* Suppressed only because the panel above draws the ring instead. */
          "focus-visible:outline-none",
          "[&::-webkit-details-marker]:hidden",
          styles.summary,
          SIZES[size].summary,
          SIZES[size].gap,
        )}
      >
        {/* Inherits both — an h3's scale and --color-heading fight the axes. */}
        <Heading
          data-slot="accordion-title"
          className="[font-size:inherit] font-medium text-inherit"
        >
          {title}
        </Heading>
        {/* A down chevron rotating to up is direction-neutral, so it needs no
				    RTL mirroring — unlike the sideways chevron accordions often use. */}
        <svg
          data-slot="accordion-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-[1.25em] shrink-0 transition-transform duration-(--duration-base,200ms) group-open:rotate-180"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div data-slot="accordion-content" className={cn(SIZES[size].content)}>
        {children}
      </div>
    </details>
  );
}

export interface AccordionEntry extends AccordionAxes {
  /** Unique within the accordion — used as the React key. */
  id: string;
  title: ReactNode;
  content: ReactNode;
  defaultOpen?: boolean;
}

export interface AccordionProps
  extends Omit<ComponentProps<"div">, "children">, AccordionAxes {
  items: AccordionEntry[];
  headingLevel?: AccordionHeadingLevel;
  /**
   * One panel open at a time. Needs a page-unique `name` to group the panels,
   * so two accordions on one page don't close each other.
   */
  exclusive?: string;
}

/**
 * Data-driven accordion — pass `items` and the axes apply to every panel.
 * Compose `AccordionItem` by hand instead when a panel needs its own markup.
 * No context and no client boundary: an FAQ stays a server component.
 */
export function Accordion({
  items,
  headingLevel = 3,
  exclusive,
  variant = "soft",
  tone = "primary",
  size = "md",
  radius = "lg",
  className,
  ...props
}: AccordionProps) {
  return (
    <div
      data-slot="accordion"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      {items.map(({ id, title, content, defaultOpen, ...itemAxes }) => (
        <AccordionItem
          key={id}
          title={title}
          headingLevel={headingLevel}
          defaultOpen={defaultOpen}
          name={exclusive}
          variant={itemAxes.variant ?? variant}
          tone={itemAxes.tone ?? tone}
          size={itemAxes.size ?? size}
          radius={itemAxes.radius ?? radius}
        >
          {content}
        </AccordionItem>
      ))}
    </div>
  );
}
