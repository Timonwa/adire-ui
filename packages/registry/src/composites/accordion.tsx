import { useId } from "react";
import type { ComponentProps, ReactNode, ToggleEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { AccordionTrigger } from "@/ui/composites/accordion-trigger";
import {
  RADIUS_CLASSES,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

/** The values of `variant`: how each panel is painted. */
export const ACCORDION_VARIANTS = [
  "solid",
  "soft",
  "outline",
  "surface",
] as const;
/** A value of `variant`: a fill, a tint, an outline, or `surface`, a tint with a border in the tone. */
export type AccordionVariant = (typeof ACCORDION_VARIANTS)[number];
/** A value of `tone`: the color family, such as `primary` or `neutral`. */
export type AccordionTone = Tone;
/** A value of `size`: the padding and text size together, from `xs` to `3xl`. */
export type AccordionSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type AccordionRadius = Radius;
/** A value of `headingLevel`: the level of each panel's title heading. It starts at 2, since the page title is the `<h1>`. */
export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

/* Same variant × tone language as Badge and Card — a panel is read, not pressed,
   so it gets the three passive variants. A closed item is only its header, which is
   pressed, so it takes Button's hover for the same variant; an open one takes none, so
   the hover can't flicker off as the pointer moves from the header into the text. */
const VARIANTS: Record<
  Exclude<AccordionVariant, "surface">,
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

/* surface is the soft tint with a border in the tone, as Badge and Tag draw it. */
const SURFACE_BORDERS: Record<AccordionTone, string> = {
  primary: "border border-accent",
  secondary: "border border-secondary",
  neutral: "border border-border-strong",
  success: "border border-success",
  warning: "border border-warning-border",
  danger: "border border-danger",
  info: "border border-info",
};

function getVariantStyles(variant: AccordionVariant, tone: AccordionTone) {
  if (variant !== "surface") return VARIANTS[variant][tone];
  const soft = VARIANTS.soft[tone];
  return {
    panel: cn(soft.panel, SURFACE_BORDERS[tone]),
    summary: soft.summary,
  };
}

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
  /** How the panel is painted: `solid` fills it, `soft` tints it and `outline` draws its border. */
  variant?: AccordionVariant;
  /** The color family of the panel and its title. */
  tone?: AccordionTone;
  /** Sets the padding and text size of the title and the content together. */
  size?: AccordionSize;
  /** The corners of the panel. */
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
  const styles = getVariantStyles(variant, tone);
  const summaryContent = (
    <>
      {/* Inherits both — an h3's scale and --color-heading fight the axes. */}
      <Heading
        /* The title, a heading at `headingLevel`. */
        data-slot="accordion-title"
        className="[font-size:inherit] font-medium text-inherit"
      >
        {title}
      </Heading>
      {/* A down chevron rotating to up is direction-neutral, so it needs no
    				    RTL mirroring — unlike the sideways chevron accordions often use. */}
      <span
        /* The chevron, which points down while the panel is closed and up while it's open. */
        data-slot="accordion-icon"
        aria-hidden="true"
        className="inline-flex size-[1.25em] shrink-0 transition-transform duration-(--duration-base,200ms) group-open:rotate-180 [&>svg]:size-full"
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
        "has-[>summary:focus-visible]:outline-2 has-[>summary:focus-visible]:outline-offset-2 has-[>summary:focus-visible]:outline-border-focus",
        styles.panel,
        RADIUS_CLASSES[radius],
        /* forced-colors strips backgrounds; the edge keeps the panel legible. */
        "forced-colors:border forced-colors:border-[ButtonBorder]",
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

/** One panel in `Accordion`'s `items`. Its `variant`, `tone`, `size` and `radius` replace the accordion's for this panel. */
export interface AccordionEntry extends AccordionAxes {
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
  variant = "soft",
  tone = "primary",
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
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      {items.map(
        ({ id, title, content, defaultOpen, disabled, ...itemAxes }) => (
          <AccordionItem
            key={id}
            title={title}
            headingLevel={headingLevel}
            defaultOpen={defaultOpen}
            disabled={disabled}
            chevron={chevron}
            name={exclusive ? groupName : undefined}
            variant={itemAxes.variant ?? variant}
            tone={itemAxes.tone ?? tone}
            size={itemAxes.size ?? size}
            radius={itemAxes.radius ?? radius}
          >
            {content}
          </AccordionItem>
        ),
      )}
    </div>
  );
}
