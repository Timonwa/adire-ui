import type { ComponentProps, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import {
  FOCUS_RING,
  LABEL_SURFACE_TONE_CLASSES,
  LABEL_TONE_CLASSES,
  PASSIVE_VARIANTS,
  RADIUS_CLASSES,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";
import { Link } from "@/ui/base/link";

/**
 * The values of `variant`: `solid` fills the badge, `surface` tints it and draws its border,
 * `soft` tints it, `outline` draws its border, and `plain` colors only the text.
 */
export const BADGE_VARIANTS = [
  "solid",
  "surface",
  "soft",
  "outline",
  "plain",
] as const satisfies readonly (
  (typeof PASSIVE_VARIANTS)[number] | "surface" | "plain"
)[];
/** A value of `variant`: how the badge is painted. */
export type BadgeVariant = (typeof BADGE_VARIANTS)[number];
/** A value of `tone`: the color family, such as `neutral` or `success`. */
export type BadgeTone = Tone;
/** A value of `size`: the padding, text size and icon size together, from `xs` to `3xl`. */
export type BadgeSize = Size;
/** A value of `radius`: the corners, from `none` to `full`. */
export type BadgeRadius = Radius;

/* Text only: the tone's text color, as on a soft badge, with no fill or border. */
const PLAIN_TONE_CLASSES: Record<BadgeTone, string> = {
  primary: "text-accent-text",
  secondary: "text-secondary-text",
  neutral: "text-text",
  success: "text-success-text",
  warning: "text-warning-text",
  danger: "text-danger-text",
  info: "text-info-text",
};

const VARIANT_CLASSES: Record<BadgeVariant, Record<BadgeTone, string>> = {
  ...LABEL_TONE_CLASSES,
  surface: LABEL_SURFACE_TONE_CLASSES,
  plain: PLAIN_TONE_CLASSES,
};

/* As wide as it's tall at each size, for a count of one or two digits. */
const CIRCLE_SIZES: Record<BadgeSize, string> = {
  xs: "min-w-4 h-4 px-0.5",
  sm: "min-w-5 h-5 px-1",
  md: "min-w-5 h-5 px-1",
  lg: "min-w-7 h-7 px-1",
  xl: "min-w-8 h-8 px-1.5",
  "2xl": "min-w-10 h-10 px-2",
  "3xl": "min-w-12 h-12 px-2",
};

/* Icons follow the text size, as Button's do. */
const SIZES: Record<BadgeSize, string> = {
  xs: "px-1.5 py-px text-2xs [&_svg]:size-2.5",
  sm: "px-2 py-0.5 text-xs [&_svg]:size-3",
  md: "px-2 py-0.5 text-xs [&_svg]:size-3",
  lg: "px-3 py-1 text-sm [&_svg]:size-3.5",
  xl: "px-3.5 py-1 text-base [&_svg]:size-4",
  "2xl": "px-4 py-1.5 text-lg [&_svg]:size-4.5",
  "3xl": "px-5 py-2 text-xl [&_svg]:size-5",
};

/** The props a Badge takes whether it renders a `<span>` or, with `href`, a link. */
export interface BadgeCommonProps {
  /** How the badge is painted. `BADGE_VARIANTS` describes each. */
  variant?: BadgeVariant;
  /** The color family. A status tone such as `success` or `danger` needs words that say the status too. */
  tone?: BadgeTone;
  /** Sets the padding, text size and icon size together. */
  size?: BadgeSize;
  /** The corners. Defaults to `full`, a pill. */
  radius?: BadgeRadius;
  /** Shows a dot in the tone's color before the text. Screen readers skip it. */
  dot?: boolean;
  /** Makes the badge as wide as it's tall, for a count of one or two digits. */
  circle?: boolean;
  /** An icon before the text, sized to match `size`. Add `aria-hidden` to it, since the text names the badge. */
  start?: ReactNode;
  /** An icon after the text, sized to match `size`. Add `aria-hidden` to it. */
  end?: ReactNode;
}

/** Badge's props: the common props, plus a `<span>`'s attributes, or an `<a>`'s when you pass `href`. */
export type BadgeProps =
  | (BadgeCommonProps & ComponentProps<"span"> & { href?: undefined })
  | (BadgeCommonProps &
      ComponentProps<"a"> & {
        /** Renders the badge as a link to this address, such as a category's page, through your router's link. */
        href: string;
        /**
         * Replaces the router link for this badge, such as `"a"`.
         * @default LinkProvider's link, or "a"
         */
        linkAs?: ElementType;
      });

/**
 * A short label for a status, a category or a count. It can't be pressed; with `href` it's a
 * link to a page, such as a category's. For one that toggles, use Chip.
 */
export function Badge(props: BadgeProps) {
  const {
    variant = "soft",
    tone = "neutral",
    size = "md",
    radius = "full",
    dot = false,
    circle = false,
    start,
    end,
    className,
    children,
    ...rest
  } = props;
  const classes = cn(
    "inline-flex items-center gap-1.5 whitespace-nowrap font-medium tabular-nums",
    VARIANT_CLASSES[variant][tone],
    SIZES[size],
    circle && cn("justify-center", CIRCLE_SIZES[size]),
    RADIUS_CLASSES[radius],
    rest.href !== undefined && cn("no-underline hover:opacity-80", FOCUS_RING),
    className,
  );
  const content = (
    <>
      {dot && (
        <span
          /* The dot before the text, with `dot`. */
          data-slot="badge-indicator"
          aria-hidden="true"
          /* forced-colors drops background colors, which would erase the dot. */
          className="size-1.5 shrink-0 rounded-full bg-current forced-colors:bg-[CanvasText]"
        />
      )}
      {start}
      {children}
      {end}
    </>
  );

  if (rest.href !== undefined) {
    const { href, linkAs, ...anchorProps } = rest as ComponentProps<"a"> & {
      href: string;
      linkAs?: ElementType;
    };
    return (
      <Link
        /* The label, or the link when it has `href`. */
        data-slot="badge"
        href={href}
        as={linkAs}
        className={classes}
        {...anchorProps}
      >
        {content}
      </Link>
    );
  }
  return (
    <span
      /* The label, or the link when it has `href`. */
      data-slot="badge"
      className={classes}
      {...(rest as ComponentProps<"span">)}
    >
      {content}
    </span>
  );
}
