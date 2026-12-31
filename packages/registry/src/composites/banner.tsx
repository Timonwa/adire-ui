"use client";

import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils/cn";
import { keepFocusNearby } from "@/lib/utils/focus";
import { useMergedRefs } from "@/lib/utils/refs";
import { useControllableState } from "@/lib/utils/state";
import {
  SURFACE_TONE_CLASSES,
  TEXT_DENSE_CLASSES,
  type PassiveVariant,
  type Tone,
  FIELD_BUTTON_SIZE_FOR,
} from "@/lib/utils/scales";
import { Card, type CardAxes } from "@/ui/composites/card";
import { CloseButton } from "@/ui/base/close-button";

const SIZES: Record<
  NonNullable<CardAxes["size"]>,
  { icon: string; dismiss: "xs" | "sm" | "md" | "lg" }
> = {
  xs: { icon: "size-3.5", dismiss: FIELD_BUTTON_SIZE_FOR.xs },
  sm: { icon: "size-4", dismiss: FIELD_BUTTON_SIZE_FOR.sm },
  md: { icon: "size-4", dismiss: FIELD_BUTTON_SIZE_FOR.md },
  lg: { icon: "size-5", dismiss: FIELD_BUTTON_SIZE_FOR.lg },
  xl: { icon: "size-5", dismiss: FIELD_BUTTON_SIZE_FOR.xl },
  "2xl": { icon: "size-6", dismiss: FIELD_BUTTON_SIZE_FOR["2xl"] },
  "3xl": { icon: "size-7", dismiss: FIELD_BUTTON_SIZE_FOR["3xl"] },
};

/** A value of `variant`: how the bar is painted, `solid`, `soft` or `outline`. */
export type BannerVariant = PassiveVariant;
/** A value of `tone`: the color family, such as `primary` or `warning`. */
export type BannerTone = Tone;

/** The props every Banner takes, whether it links or not: its look, Card's `size`, `radius` and `elevation`, and its own. */
export interface BannerOwnProps extends Omit<CardAxes, "variant"> {
  /** How the bar is painted: `solid` fills it, `soft` tints it and `outline` draws its border. */
  variant?: BannerVariant;
  /** The color family. A status tone, such as `warning`, needs an icon or words that say it too. */
  tone?: BannerTone;
  /** Whether the bar renders at all, for a bar you control. Decide it before render, such as from a cookie, so a closed bar never flashes on load. */
  open?: boolean;
  /**
   * Whether the bar renders at first, when `open` isn't passed. The bar then hides itself when closed.
   * @default true
   */
  defaultOpen?: boolean;
  /**
   * Shows a close button. Without a link, it's shown whenever you pass `onOpenChange`.
   * @default true when `onOpenChange` is passed
   */
  dismissible?: boolean;
  /** The close button's accessible name. */
  closeLabel?: string;
  /** The accessible name of the `aside`. A bar with `href` is named by its text instead. */
  label?: string;
  /** An icon before the message, hidden from screen readers. */
  icon?: ReactNode;
  /** The message. */
  children?: ReactNode;
}

/**
 * Banner's props: either `href`, which makes the whole bar one link, or `action`
 * and `onOpenChange`, never both, since a control inside a link is invalid HTML.
 */
export type BannerProps = BannerOwnProps &
  (
    | {
        /** Makes the whole bar one link, such as to a launch or sale page. */
        href: string;
        /** Replaces the router's link for this bar, such as `"a"` for a plain anchor. */
        linkAs?: ElementType;
        action?: never;
        onOpenChange?: never;
      }
    | {
        href?: undefined;
        linkAs?: never;
        /** One link or button after the message. */
        action?: ReactNode;
        /**
         * Called with `false` when the close button is pressed, and shows the button. A bar you
         * control hides when you pass `open={false}`; remembering the choice is your code's job.
         */
        onOpenChange?: (open: boolean) => void;
      }
  ) &
  Omit<HTMLAttributes<HTMLElement>, "children"> & {
    /** Lands on the link, or the `aside` when there is no `href`. */
    ref?: Ref<HTMLElement>;
  };

/* `open` is the whole state and dismissal is a callback, so visibility is decided
   before render: read a cookie on the server and pass `open`. Deciding it from
   localStorage after mount flashes the banner on every load, then shifts the page
   down when it hides. */
/**
 * A site-wide notice bar at the top of the page, above the header, such as for a launch
 * or a holiday closing. It renders a named `aside` holding a message and one action, or one link.
 */
export function Banner({
  open: openProp,
  defaultOpen = true,
  dismissible: dismissibleProp,
  closeLabel = "Close announcement",
  label = "Announcement",
  icon,
  variant = "soft",
  tone = "primary",
  size = "md",
  radius = "none",
  elevation = "none",
  className,
  children,
  ...rest
}: BannerProps) {
  const { href, linkAs, action, onOpenChange, ref, ...regionProps } = rest as {
    href?: string;
    linkAs?: ElementType;
    action?: ReactNode;
    onOpenChange?: (open: boolean) => void;
  } & HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> };
  /* Called before the early return: a hook can't follow one. */
  const asideRef = useMergedRefs(keepFocusNearby, ref);
  const [open, setOpen] = useControllableState(openProp, {
    defaultValue: defaultOpen,
    onValueChange: onOpenChange,
  });
  if (!open) return null;

  const sizes = SIZES[size];
  const dismissible = dismissibleProp ?? Boolean(onOpenChange);
  /* Never inside the linking bar, where it would be a control in a link (4.1.2). */
  const showClose = dismissible && href === undefined;

  const shell = cn(
    SURFACE_TONE_CLASSES[variant][tone],
    TEXT_DENSE_CLASSES[size],
    className,
  );

  const content = (
    /* Links take the bar's own text color, so they meet its contrast too. */
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 [&_a]:text-current [&_a]:decoration-current">
      {icon && (
        <span
          /* The box around the icon from `icon`. */
          data-slot="banner-icon"
          aria-hidden="true"
          className={cn("shrink-0 [&_svg]:size-full", sizes.icon)}
        >
          {icon}
        </span>
      )}
      {/* A <div>, so the message can hold block content such as a list. */}
      <div
        /* The message, from `children`. */
        data-slot="banner-content"
        className="min-w-0 text-center"
      >
        {children}
      </div>
      {action && (
        <span
          /* The box around the link or button from `action`. */
          data-slot="banner-actions"
          className="shrink-0"
        >
          {action}
        </span>
      )}
      {showClose && (
        <CloseButton
          label={closeLabel}
          onClick={() => setOpen(false)}
          size={sizes.dismiss}
          /* ms-auto pushes it to the reading end without pulling the message
					   off center. */
          className="ms-auto shrink-0 text-current hover:bg-current/10 focus-visible:outline-current"
        />
      )}
    </div>
  );

  /* A plain Card, because the bar paints itself. */
  const axes = { variant: "plain", size, radius, elevation } as const;
  /* A linking bar is an anchor, so the whole strip is one tab stop; otherwise it
	   is an aside and only the action inside is focusable. The link is named by its
	   visible text, not `label`, so speech input can say what it shows. */
  if (href !== undefined) {
    return (
      <Card
        /* The bar, a Card rendered as a named `aside`, or as one link with `href`. */
        data-slot="banner"
        {...axes}
        href={href}
        linkAs={linkAs}
        className={shell}
        {...regionProps}
        /* Sound: React only ever writes this anchor into the ref. */
        ref={ref as Ref<HTMLAnchorElement>}
      >
        {content}
      </Card>
    );
  }

  return (
    <Card
      /* The bar, a Card rendered as a named `aside`, or as one link with `href`. */
      data-slot="banner"
      {...axes}
      as="aside"
      aria-label={label}
      className={shell}
      {...regionProps}
      ref={asideRef}
    >
      {content}
    </Card>
  );
}
