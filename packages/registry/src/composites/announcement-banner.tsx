"use client";

import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils/cn";
import { keepFocusNearby } from "@/lib/utils/focus";
import { useMergedRefs } from "@/lib/utils/refs";
import { TEXT_DENSE_CLASSES } from "@/lib/utils/scales";
import { Card, type CardAxes } from "@/ui/composites/card";
import { IconButton } from "@/ui/base/icon-button";

const SIZES: Record<
  NonNullable<CardAxes["size"]>,
  { icon: string; dismiss: "xs" | "sm" | "md" | "lg" }
> = {
  xs: { icon: "size-3.5", dismiss: "xs" },
  sm: { icon: "size-4", dismiss: "xs" },
  md: { icon: "size-4", dismiss: "sm" },
  lg: { icon: "size-5", dismiss: "sm" },
  xl: { icon: "size-5", dismiss: "md" },
  "2xl": { icon: "size-6", dismiss: "md" },
  "3xl": { icon: "size-7", dismiss: "lg" },
};

/** The props every AnnouncementBanner takes, whether it links or not: Card's `variant`, `tone`, `size`, `radius` and `elevation`, plus its own. */
export interface AnnouncementBannerOwnProps extends CardAxes {
  /** Whether the bar renders at all. Decide it before render, such as from a cookie, so a closed bar never flashes on load. */
  open?: boolean;
  /** The close button's accessible name. */
  closeLabel?: string;
  /** The accessible name of the `aside`. A bar with `href` is named by its text instead. */
  label?: string;
  /** An icon before the message, hidden from screen readers. */
  icon?: ReactNode;
  /**
   * The address of a photo behind the bar. It adds a dark scrim and light text, so the
   * text stays readable over any image.
   */
  backgroundImage?: string;
  /** The message. */
  children?: ReactNode;
}

/**
 * AnnouncementBanner's props: either `href`, which makes the whole bar one link, or `action`
 * and `onClose`, never both, since a control inside a link is invalid HTML.
 */
export type AnnouncementBannerProps = AnnouncementBannerOwnProps &
  (
    | {
        /** Makes the whole bar one link, such as to a launch or sale page. */
        href: string;
        /** Replaces the router's link for this bar, such as `"a"` for a plain anchor. */
        linkAs?: ElementType;
        action?: never;
        onClose?: never;
      }
    | {
        href?: undefined;
        linkAs?: never;
        /** One link or button after the message. */
        action?: ReactNode;
        /**
         * Shows a close button and runs when it's pressed. Hiding the bar and remembering
         * the choice are your code's job; focus then moves to the next control after it.
         */
        onClose?: () => void;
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
export function AnnouncementBanner({
  open = true,
  closeLabel = "Close announcement",
  label = "Announcement",
  icon,
  backgroundImage,
  variant = "soft",
  tone = "primary",
  size = "md",
  radius = "none",
  elevation = "none",
  className,
  children,
  ...rest
}: AnnouncementBannerProps) {
  const { href, linkAs, action, onClose, ref, ...regionProps } = rest as {
    href?: string;
    linkAs?: ElementType;
    action?: ReactNode;
    onClose?: () => void;
  } & HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> };
  /* Called before the early return: a hook can't follow one. */
  const asideRef = useMergedRefs(keepFocusNearby, ref);
  if (!open) return null;

  const sizes = SIZES[size];
  /* Never inside the linking bar, where it would be a control in a link (4.1.2). */
  const showClose = Boolean(onClose) && href === undefined;

  const shell = cn(
    TEXT_DENSE_CLASSES[size],
    backgroundImage && "relative bg-cover bg-center text-on-media",
    className,
  );

  const content = (
    /* Links take the bar's own text color, so they meet its contrast too. */
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 [&_a]:text-current [&_a]:decoration-current">
      {icon && (
        <span
          /* The box around the icon from `icon`. */
          data-slot="announcement-banner-icon"
          aria-hidden="true"
          className={cn("shrink-0 [&_svg]:size-full", sizes.icon)}
        >
          {icon}
        </span>
      )}
      <p
        /* The message, from `children`. */
        data-slot="announcement-banner-content"
        className="min-w-0 text-center"
      >
        {children}
      </p>
      {action && (
        <span
          /* The box around the link or button from `action`. */
          data-slot="announcement-banner-actions"
          className="shrink-0"
        >
          {action}
        </span>
      )}
      {showClose && (
        <IconButton
          label={closeLabel}
          onClick={onClose}
          variant="ghost"
          tone="neutral"
          size={sizes.dismiss}
          /* ms-auto pushes it to the reading end without pulling the message
					   off center. */
          className="ms-auto shrink-0 text-current hover:bg-current/10 focus-visible:outline-current"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </IconButton>
      )}
    </div>
  );

  const body = backgroundImage ? (
    <>
      {/* The scrim sits between photo and text, and is decoration. */}
      <span
        /* The dark layer between the photo from `backgroundImage` and the text. */
        data-slot="announcement-banner-backdrop"
        aria-hidden="true"
        className="absolute inset-0 bg-media-scrim"
        style={{ zIndex: 0 }}
      />
      <div className="relative">{content}</div>
    </>
  ) : (
    content
  );

  const axes = { variant, tone, size, radius, elevation };
  const style = backgroundImage
    ? {
        ...regionProps.style,
        /* Quoted: an unquoted url() breaks on parentheses and spaces, which
				   any real image URL may contain. */
        backgroundImage: `url("${backgroundImage}")`,
      }
    : regionProps.style;

  /* A linking bar is an anchor, so the whole strip is one tab stop; otherwise it
	   is an aside and only the action inside is focusable. The link is named by its
	   visible text, not `label`, so speech input can say what it shows. */
  if (href !== undefined) {
    return (
      <Card
        /* The bar, a Card rendered as a named `aside`, or as one link with `href`. */
        data-slot="announcement-banner"
        {...axes}
        href={href}
        linkAs={linkAs}
        className={shell}
        {...regionProps}
        /* Sound: React only ever writes this anchor into the ref. */
        ref={ref as Ref<HTMLAnchorElement>}
        style={style}
      >
        {body}
      </Card>
    );
  }

  return (
    <Card
      /* The bar, a Card rendered as a named `aside`, or as one link with `href`. */
      data-slot="announcement-banner"
      {...axes}
      as="aside"
      aria-label={label}
      className={shell}
      {...regionProps}
      ref={asideRef}
      style={style}
    >
      {body}
    </Card>
  );
}
