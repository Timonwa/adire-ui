import type {
  ComponentProps,
  ElementType,
  HTMLAttributes,
  ReactNode,
  Ref,
} from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import {
  ELEVATION_CLASSES,
  ELEVATION_STEPS,
  FOCUS_RING,
  RADIUS_CLASSES,
  SURFACE_TONE_CLASSES,
  type Elevation,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";

export { ELEVATION_STEPS };

/** The values of `variant`: how the card is painted. */
export const CARD_VARIANTS = [
  "solid",
  "soft",
  "outline",
  "raised",
  "ghost",
] as const;
/** A value of `variant`: a fill, a tint, an outline, `raised` (an opaque surface with a border) or `ghost` (no surface at all). */
export type CardVariant = (typeof CARD_VARIANTS)[number];

/** The values of `orientation`: whether the card's parts stack or sit side by side. */
export const CARD_ORIENTATIONS = ["vertical", "horizontal"] as const;
/** A value of `orientation`: `vertical` stacks the parts; `horizontal` puts a `CardImage` beside the rest. */
export type CardOrientation = (typeof CARD_ORIENTATIONS)[number];

/* raised and ghost take no tone: raised is the theme's opaque raised surface, for a
   translucent theme where every tinted card shows the page through it; ghost is bare. */
const PLAIN_VARIANTS: Record<"raised" | "ghost", string> = {
  raised: "border border-card-border bg-surface-raised text-text",
  ghost: "text-text",
};
/** A value of `tone`: the color family, such as `neutral` or `primary`. */
export type CardTone = Tone;
/** A value of `size`: the card's padding, from `xs` to `3xl`. */
export type CardSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type CardRadius = Radius;
/** A value of `elevation`: `none` adds no shadow, and `1` to `4` add a shadow from your theme's ramp. */
export type CardElevation = Elevation;

/* --card-pad is what the sections bleed against, so an image can reach the card's
   edge without knowing which size it is in. */
const SIZES: Record<CardSize, string> = {
  /* From --density, the spacing unit inside every slot, so the bleed matches the padding in every style. */
  xs: "p-(--card-pad) [--card-pad:calc(var(--density)*2)]",
  sm: "p-(--card-pad) [--card-pad:calc(var(--density)*3)]",
  md: "p-(--card-pad) [--card-pad:calc(var(--density)*4)]",
  lg: "p-(--card-pad) [--card-pad:calc(var(--density)*5)]",
  xl: "p-(--card-pad) [--card-pad:calc(var(--density)*6)]",
  "2xl": "p-(--card-pad) [--card-pad:calc(var(--density)*8)]",
  "3xl": "p-(--card-pad) [--card-pad:calc(var(--density)*10)]",
};

/** The props that set a card's look, whether it renders a link or another element. */
export interface CardAxes {
  /** How the card is painted: `solid` fills it, `soft` tints it, `outline` draws its border on your theme's surface, `raised` is an opaque raised surface and `ghost` has none. */
  variant?: CardVariant;
  /** The color family. With `soft`, `neutral` is your theme's card surface, read from its card tokens. `raised` and `ghost` take no tone. */
  tone?: CardTone;
  /** Sets the padding, which `CardImage` and a divided `CardFooter` reach past to the card's edge. */
  size?: CardSize;
  /** The corners. Content that reaches the edge, such as a `CardImage`, is clipped to them. */
  radius?: CardRadius;
  /** Adds a shadow from your theme's ramp. The `soft` `neutral` card has a shadow of its own, so it needs none. */
  elevation?: CardElevation;
}

/** The props every Card takes, whether it renders a link or another element. */
export interface CardOwnProps extends CardAxes {
  /**
   * Whether the card's parts stack or sit side by side, with a `CardImage` at the start.
   * @default "vertical"
   */
  orientation?: CardOrientation;
  /** The card's content, such as a `CardHeader` and a `CardBody`. */
  children?: ReactNode;
}

/** Card's props: the look props, plus an `<a>`'s attributes with `href`, or the attributes of the element `as` names. */
export type CardProps = CardOwnProps &
  (
    | ({
        /**
         * Makes the whole card one link to this address. A link can't hold another link
         * or a button, so a card with its own controls leaves `href` off and links its
         * title instead.
         */
        href: string;
        /**
         * Replaces the router link for this one card, such as `"a"` so the browser handles the address.
         * @default LinkProvider's link, or "a"
         */
        linkAs?: ElementType;
      } & Omit<ComponentProps<"a">, "href">)
    | ({
        href?: undefined;
        linkAs?: never;
        /** The element the card renders, such as `article` for content that stands alone or `li` inside a list. */
        as?: ElementType;
      } & HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> })
  );

/**
 * A surface that groups content about one subject. With `href` the whole card is one
 * link, so its title, image and text are one Tab stop instead of three.
 */
export function Card({
  variant = "soft",
  tone = "neutral",
  size = "md",
  radius = "lg",
  elevation = "none",
  orientation = "vertical",
  className,
  children,
  ...rest
}: CardProps) {
  const surface = cn(
    /* overflow-hidden clips a bleeding image to the card's own radius; the gap
		   matches the padding, so the space under a bled image equals the space at
		   its sides. */
    "group/card flex gap-(--card-pad) overflow-hidden",
    orientation === "horizontal" ? "flex-row" : "flex-col",
    variant === "raised" || variant === "ghost"
      ? PLAIN_VARIANTS[variant]
      : SURFACE_TONE_CLASSES[variant][tone],
    SIZES[size],
    RADIUS_CLASSES[radius],
    /* The house panel already carries a shadow, so only add one when asked. */
    elevation !== "none" && ELEVATION_CLASSES[elevation],
    /* forced-colors drops backgrounds; the edge keeps the card a card. */
    "forced-colors:border forced-colors:border-[CanvasText]",
    className,
  );

  if (rest.href !== undefined) {
    const { href, linkAs, ...anchorProps } = rest;
    return (
      <Link
        /* The card, or the link when it has `href`. */
        data-slot="card"
        data-orientation={orientation}
        as={linkAs}
        href={href}
        className={cn(
          surface,
          /* No display class here: it would win the merge against the flex
					   layout above and collapse the section gaps. */
          "gpu-layer hover-lift",
          FOCUS_RING,
        )}
        {...anchorProps}
      >
        {children}
      </Link>
    );
  }

  const { as: Element = "div", ...elementProps } = rest;
  return (
    <Element
      /* The card, or the link when it has `href`. */
      data-slot="card"
      data-orientation={orientation}
      className={surface}
      {...elementProps}
    >
      {children}
    </Element>
  );
}

/** The props of a card section: a `<div>`'s attributes. */
export interface CardSectionProps extends ComponentProps<"div"> {
  /** The section's content. */
  children?: ReactNode;
}

/**
 * Media at the top of a card, such as an `Image`, or at its start in a horizontal card. It
 * reaches past the card's padding to its edges, and the card clips it to its corners.
 */
export function CardImage({ className, children, ...props }: CardSectionProps) {
  return (
    <div
      /* The media at the top, reaching the card's edges. */
      data-slot="card-image"
      className={cn(
        "-mx-(--card-pad) -mt-(--card-pad) overflow-hidden",
        /* Beside the rest in a horizontal card: the start, top and bottom edges, a third wide. */
        "group-data-[orientation=horizontal]/card:-my-(--card-pad) group-data-[orientation=horizontal]/card:me-0 group-data-[orientation=horizontal]/card:w-1/3 group-data-[orientation=horizontal]/card:shrink-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** CardHeader's props, plus a `<div>`'s attributes. */
export interface CardHeaderProps extends CardSectionProps {
  /** Shows at the end of the header row, such as a Badge or a menu button. */
  action?: ReactNode;
}

/** The top row of a card: the title and description, with `action` at the end. */
export function CardHeader({
  action,
  className,
  children,
  ...props
}: CardHeaderProps) {
  return (
    <div
      /* The row holding the title, the description and the action. */
      data-slot="card-header"
      className={cn("flex items-start justify-between gap-3", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-1">{children}</div>
      {action && (
        <div
          /* The box at the end of the header holding `action`. */
          data-slot="card-header-action"
          className="shrink-0"
        >
          {action}
        </div>
      )}
    </div>
  );
}

/** A value of `headingLevel`: the level of a card's title heading. It starts at 2, since the page title is the `<h1>`. */
export type CardHeadingLevel = 2 | 3 | 4 | 5 | 6;

/** CardTitle's props, plus a heading's attributes. */
export interface CardTitleProps extends ComponentProps<"h3"> {
  /** The level of the title's heading. Match it to your page outline; cards in a list usually share one level. */
  headingLevel?: CardHeadingLevel;
  /** The title text. */
  children?: ReactNode;
}

/** The card's title, as a heading that takes the card's text size and color rather than your theme's heading styles. */
export function CardTitle({
  headingLevel = 3,
  className,
  children,
  ...props
}: CardTitleProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <Heading
      /* The title heading. */
      data-slot="card-title"
      /* Inherits size and color so the card's own scale and tone win over the
			   global heading styles. */
      className={cn(
        "[font-size:inherit] font-semibold text-inherit",
        className,
      )}
      {...props}
    >
      {children}
    </Heading>
  );
}

/** CardDescription's props: a `<p>`'s attributes. */
export interface CardDescriptionProps extends ComponentProps<"p"> {
  /** The description text. */
  children?: ReactNode;
}

/** Text under the title, as a `<p>` in your theme's muted text color. */
export function CardDescription({
  className,
  children,
  ...props
}: CardDescriptionProps) {
  return (
    <p
      /* The text under the title. */
      data-slot="card-description"
      className={cn("text-muted", className)}
      {...props}
    >
      {children}
    </p>
  );
}

/** The card's main content. It grows to fill the card, so a footer sits at the bottom of cards stretched to one height. */
export function CardBody({ className, children, ...props }: CardSectionProps) {
  return (
    <div
      /* The main content. */
      data-slot="card-body"
      className={cn("min-w-0 flex-1", className)}
      {...props}
    >
      {children}
    </div>
  );
}

/** CardFooter's props, plus a `<div>`'s attributes. */
export interface CardFooterProps extends CardSectionProps {
  /** Draws a rule above the footer across the card's full width, past its padding. */
  divided?: boolean;
}

/** A row at the bottom of a card for actions or details, which wraps onto more lines when it runs out of room. */
export function CardFooter({
  divided = false,
  className,
  children,
  ...props
}: CardFooterProps) {
  return (
    <div
      /* The row at the bottom, for actions or details. */
      data-slot="card-footer"
      className={cn(
        "flex flex-wrap items-center gap-2",
        divided &&
          "-mx-(--card-pad) border-t border-card-border px-(--card-pad) pt-(--card-pad)",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
