"use client";

import type { ElementType, HTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils/cn";
import { TEXT_DENSE } from "@/lib/utils/scales";
import { Card, type CardAxes } from "@/ui/components/card";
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

export interface AnnouncementBannerOwnProps extends CardAxes {
  /** Render nothing when false — see the note on persisting a dismissal. */
  open?: boolean;
  /** Shows the dismiss button. Remembering the choice is the app's job. */
  onClose?: () => void;
  closeLabel?: string;
  /** Accessible name for the region — translate it. A linking bar is named by its text. */
  label?: string;
  icon?: ReactNode;
  /**
   * Photo behind the bar. Comes with a scrim and light text, because contrast
   * over an image you have not seen cannot be guaranteed any other way.
   */
  backgroundImage?: string;
  children?: ReactNode;
}

/**
 * `href` and `action` are mutually exclusive at the type level: a button inside
 * an anchor is invalid HTML, and a keyboard user cannot reach the inner control
 * predictably. Either the whole bar links, or it carries an action.
 */
export type AnnouncementBannerProps = AnnouncementBannerOwnProps &
  (
    | {
        /** Makes the whole bar one link — common for a launch or sale notice. */
        href: string;
        linkAs?: ElementType;
        action?: never;
      }
    | {
        href?: undefined;
        linkAs?: never;
        /** One link or button at the reading end. */
        action?: ReactNode;
      }
  ) &
  Omit<HTMLAttributes<HTMLElement>, "children"> & {
    /** Lands on the link, or the `aside` when there is no `href`. */
    ref?: Ref<HTMLElement>;
  };

/**
 * Site-wide notice bar: the first thing on the page, above the header or hero
 * and in normal flow, never over the content. Full-bleed and square so it meets
 * the viewport edges. Holds text and one action, and renders as a named `aside`,
 * since it is complementary to the page rather than part of it.
 *
 * `open` is the whole state and dismissal is a callback, so visibility is decided
 * before render — read a cookie server-side and pass `open`. Deciding it from
 * localStorage after mount flashes the banner on every load, then shifts the page
 * down when it hides.
 *
 * For a message about the page's own content or a form, use alert. For a
 * promotional block inside the content, compose a Card.
 */
export function AnnouncementBanner({
  open = true,
  onClose,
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
  if (!open) return null;

  const sizes = SIZES[size];
  const { href, linkAs, action, ref, ...regionProps } = rest as {
    href?: string;
    linkAs?: ElementType;
    action?: ReactNode;
  } & HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> };

  const shell = cn(
    TEXT_DENSE[size],
    backgroundImage && "relative bg-cover bg-center text-on-media",
    className,
  );

  const content = (
    /* Links take the bar's own text color, so they meet its contrast too. */
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 [&_a]:text-current [&_a]:decoration-current">
      {icon && (
        <span
          data-slot="announcement-banner-icon"
          aria-hidden="true"
          className={cn("shrink-0 [&_svg]:size-full", sizes.icon)}
        >
          {icon}
        </span>
      )}
      <p
        data-slot="announcement-banner-content"
        className="min-w-0 text-center"
      >
        {children}
      </p>
      {action && (
        <span data-slot="announcement-banner-actions" className="shrink-0">
          {action}
        </span>
      )}
      {onClose && (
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
      data-slot="announcement-banner"
      {...axes}
      as="aside"
      aria-label={label}
      className={shell}
      {...regionProps}
      ref={ref}
      style={style}
    >
      {body}
    </Card>
  );
}
