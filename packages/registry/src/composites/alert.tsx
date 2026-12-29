"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { keepFocusNearby } from "@/lib/utils/focus";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  LIVE_ROLES,
  MESSAGE_TONE_CLASSES,
  RADIUS_CLASSES,
  TEXT_CLASSES,
  type LiveLevel,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";
import { ButtonToneContext } from "@/ui/base/button";
import { CloseButton } from "@/ui/base/close-button";
import type { IconButtonSize } from "@/ui/base/icon-button";
import { LiveText } from "@/ui/composites/live-shared";

/** The values of `variant`: how the alert is painted. */
export const ALERT_VARIANTS = ["solid", "soft", "outline", "surface"] as const;
/** How the alert is painted: `solid` fills it with the tone, `soft` tints it, `outline` draws a border and `surface` does both. */
export type AlertVariant = (typeof ALERT_VARIANTS)[number];

/* surface is the soft tint with a border in the tone. */
const SURFACE_BORDERS: Record<AlertTone, string> = {
  primary: "border border-accent",
  secondary: "border border-secondary",
  neutral: "border border-border-strong",
  success: "border border-success",
  warning: "border border-warning-border",
  danger: "border border-danger",
  info: "border border-info",
};
/** The color family, from `primary` to `info`. The four status tones also bring their own icon. */
export type AlertTone = Tone;
/** The size steps, from `xs` to `3xl`: padding, gaps, text and icon size together. */
export type AlertSize = Size;
/** The corner steps, from `none` to `full`. */
export type AlertRadius = Radius;
/** How a screen reader announces the alert when it appears: `off`, `polite` or `assertive`. */
export type AlertLive = LiveLevel;
/** The heading levels the title can take, so it fits your page's outline. */
export type AlertHeadingLevel = 2 | 3 | 4 | 5 | 6;

const SIZES: Record<
  AlertSize,
  {
    box: string;
    gap: string;
    icon: string;
    /* Matches the leading icon; the button's own ladder drifts from it. */
    dismissIcon: string;
    dismiss: IconButtonSize;
  }
> = {
  xs: {
    box: "p-2",
    gap: "gap-1.5",
    icon: "size-3.5",
    dismissIcon: "[&_svg]:size-3.5",
    dismiss: "xs",
  },
  sm: {
    box: "p-2.5",
    gap: "gap-2",
    icon: "size-4",
    dismissIcon: "[&_svg]:size-4",
    dismiss: "xs",
  },
  md: {
    box: "p-3",
    gap: "gap-2.5",
    icon: "size-5",
    dismissIcon: "[&_svg]:size-5",
    dismiss: "sm",
  },
  lg: {
    box: "p-3.5",
    gap: "gap-3",
    icon: "size-5",
    dismissIcon: "[&_svg]:size-5",
    dismiss: "sm",
  },
  xl: {
    box: "p-4",
    gap: "gap-3",
    icon: "size-6",
    dismissIcon: "[&_svg]:size-6",
    dismiss: "md",
  },
  "2xl": {
    box: "p-5",
    gap: "gap-4",
    icon: "size-7",
    dismissIcon: "[&_svg]:size-7",
    dismiss: "md",
  },
  "3xl": {
    box: "p-6",
    gap: "gap-4",
    icon: "size-8",
    dismissIcon: "[&_svg]:size-8",
    dismiss: "lg",
  },
};

const ICON_PATHS: Partial<Record<AlertTone, ReactNode>> = {
  success: <path d="M20 6 9 17l-5-5" />,
  warning: (
    <>
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    </>
  ),
  danger: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m15 9-6 6" />
      <path d="m9 9 6 6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </>
  ),
};

/** Alert's props, on top of the `<div>`'s own. */
export interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  /** A bold lead line above the message, rendered as a paragraph unless `headingLevel` makes it a heading. */
  title?: ReactNode;
  /**
   * Renders the title as a heading at this level. Leave it unset for most alerts, since
   * a message isn't a section of the page and would clutter its outline.
   */
  headingLevel?: AlertHeadingLevel;
  /** How strongly the alert is painted: a full fill, a tint or a border. */
  variant?: AlertVariant;
  /** The color family. Pair a status tone with words that say the status, since color alone doesn't. */
  tone?: AlertTone;
  /** The padding, gaps, text and icon size together. */
  size?: AlertSize;
  /** The corners, from `none` to `full`. */
  radius?: AlertRadius;
  /**
   * How a screen reader announces the alert when it appears. Keep `off` for an alert on the
   * page at load, use `polite` for results and `assertive` only for errors that interrupt.
   * @default "assertive" for a danger alert with `reveal`, "off" otherwise
   */
  live?: AlertLive;
  /**
   * Scrolls the alert into view when it appears, such as an error from a form submitted
   * below the fold. A danger alert that reveals itself also announces, unless `live` says otherwise.
   */
  reveal?: boolean;
  /**
   * The icon before the message, or `false` for none. It's hidden from screen readers.
   * @default A matching icon for the success, warning, danger and info tones; none for the others
   */
  icon?: ReactNode | false;
  /** Buttons or links under the message. A Button here takes the alert's tone unless it sets its own. */
  actions?: ReactNode;
  /**
   * Shows a close button, and is called with `false` when it's pressed. Removing the alert is
   * your code's job; when it goes with focus inside, focus moves to the next control after it, or the one before.
   */
  onOpenChange?: (open: boolean) => void;
  /** The close button's accessible name. */
  closeLabel?: string;
}

/* "instant" by name, as @timonwa/react-hooks' scrollElementIntoView does: "auto" would follow
   html { scroll-behavior: smooth }. Checked, since jsdom has no scrollIntoView. */
function scrollIntoViewOnMount(node: HTMLDivElement | null) {
  if (node && "scrollIntoView" in node)
    node.scrollIntoView({ block: "nearest", behavior: "instant" });
}

function revealAndKeepFocusNearby(node: HTMLDivElement | null) {
  scrollIntoViewOnMount(node);
  return keepFocusNearby(node);
}

/**
 * A message about the content beside it, such as a saved form or a failed payment. Its icon
 * and words carry the meaning, so it never relies on color alone.
 */
export function Alert({
  title,
  headingLevel,
  variant = "soft",
  tone = "info",
  size = "md",
  radius = "lg",
  reveal: revealProp,
  live: liveProp,
  icon,
  actions,
  onOpenChange,
  closeLabel = "Close",
  className,
  children,
  ref,
  ...props
}: AlertProps) {
  /* Derived here, not as defaults: the React Compiler can't reorder defaults that read
     other props. No alert scrolls on its own: one already on the page at load, or on
     every navigation back, would jump the page. A danger alert that reveals speaks up. */
  const reveal = revealProp ?? false;
  const isUrgent = tone === "danger" && reveal;
  const live = liveProp ?? (isUrgent ? "assertive" : "off");
  const mergedRef = useMergedRefs(
    reveal ? revealAndKeepFocusNearby : keepFocusNearby,
    ref,
  );
  const sizes = SIZES[size];
  const defaultIcon = ICON_PATHS[tone];
  const showIcon = icon !== false && (icon || defaultIcon);
  const Title = headingLevel ? (`h${headingLevel}` as const) : "p";

  const words = (
    <>
      {title && (
        <Title
          /* The bold title, a paragraph or a heading at `headingLevel`. */
          data-slot="alert-title"
          className="font-semibold text-inherit [font-size:inherit]"
        >
          {title}
        </Title>
      )}
      {children && (
        /* Links take the alert's own text color, so they meet its contrast too. */
        <div
          /* The message, from `children`. */
          data-slot="alert-description"
          className="min-w-0 [&_a]:text-current [&_a]:decoration-current"
        >
          {children}
        </div>
      )}
    </>
  );

  return (
    <div
      /* The alert's box, holding the icon, body and close button in a row. */
      data-slot="alert"
      ref={mergedRef}
      role={LIVE_ROLES[live]}
      className={cn(
        "flex",
        sizes.box,
        sizes.gap,
        TEXT_CLASSES[size],
        variant === "surface"
          ? cn(MESSAGE_TONE_CLASSES.soft[tone], SURFACE_BORDERS[tone])
          : MESSAGE_TONE_CLASSES[variant][tone],
        RADIUS_CLASSES[radius],
        /* forced-colors drops the background, so the tone would vanish; the
				   border keeps the banner readable as a distinct block. */
        "forced-colors:border forced-colors:border-[CanvasText]",
        className,
      )}
      {...props}
    >
      {/* One line tall, so the icon centers on the first line of text, however many follow. */}
      {showIcon ? (
        <span className="flex h-lh shrink-0 items-center">
          {icon ? (
            <span
              /* The box around an icon you pass in `icon`. */
              data-slot="alert-icon"
              aria-hidden="true"
              className={cn("shrink-0", sizes.icon)}
            >
              {icon}
            </span>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={cn("shrink-0", sizes.icon)}
            >
              {defaultIcon}
            </svg>
          )}
        </span>
      ) : null}

      <div
        /* The column holding the title, message and actions. */
        data-slot="alert-body"
        className={cn("flex min-w-0 flex-1 flex-col", sizes.gap)}
      >
        {/* An announcing alert fills its words in after the region mounts, so screen
            readers hear them; one at rest renders them at once. */}
        {live === "off" ? words : <LiveText>{words}</LiveText>}
        {actions && (
          <div
            /* The row of buttons or links from `actions`. */
            data-slot="alert-actions"
            className="flex flex-wrap items-center gap-2"
          >
            <ButtonToneContext value={tone}>{actions}</ButtonToneContext>
          </div>
        )}
      </div>

      {/* The button is taller than a line; it overflows this box into the padding, centered. */}
      {onOpenChange && (
        <span className="flex h-lh shrink-0 items-center">
          <CloseButton
            label={closeLabel}
            onClick={() => onOpenChange(false)}
            size={sizes.dismiss}
            /* currentColor: a fixed tone disappears on a solid surface. */
            className={cn(
              "shrink-0 text-current hover:bg-current/10 focus-visible:outline-current",
              sizes.dismissIcon,
            )}
          />
        </span>
      )}
    </div>
  );
}
