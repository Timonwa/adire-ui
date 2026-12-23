"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { keepFocusNearby, useMergedRefs } from "@/lib/utils/refs";
import {
  LIVE_ROLES,
  MESSAGE_TONES,
  RADII,
  TEXT,
  type Live,
  type Radius,
  type Size,
  type Tone,
} from "@/lib/utils/scales";
import { ButtonToneContext } from "@/ui/base/button";
import { IconButton, type IconButtonSize } from "@/ui/base/icon-button";
import { LiveText } from "@/ui/components/live-shared";

export type AlertVariant = "solid" | "soft" | "outline";
export type AlertTone = Tone;
export type AlertSize = Size;
export type AlertRadius = Radius;
/** How assertively a screen reader interrupts when the alert appears. */
export type AlertLive = Live;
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

export interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  /** Short lead line. Plain text by default — pass headingLevel to make it a heading. */
  title?: ReactNode;
  /**
   * Promotes the title into a real heading. Leave unset for ordinary banners:
   * a notification isn't a document section, and an h3 per error would clutter
   * the page outline a screen reader navigates by.
   */
  headingLevel?: AlertHeadingLevel;
  variant?: AlertVariant;
  tone?: AlertTone;
  size?: AlertSize;
  radius?: AlertRadius;
  /**
   * Announcement behavior. Keep "off" for an alert that is already on the page
   * at load — a live region there announces nothing useful. Use "polite" for
   * results and confirmations, "assertive" only for errors that interrupt. Defaults
   * to "assertive" for a danger alert that reveals itself, "off" otherwise.
   */
  live?: AlertLive;
  /**
   * Scrolls the alert into view when it appears, so an error that lands below the
   * fold is seen. On by default for `tone="danger"`.
   */
  reveal?: boolean;
  /** Icon slot — a tone-appropriate default for the semantic tones, or false for none. */
  icon?: ReactNode | false;
  /** Buttons or links, rendered under the message. Buttons take the alert's tone unless they set their own. */
  actions?: ReactNode;
  /**
   * Shows a dismiss button. Removing the alert is the caller's to do; when it goes with
   * focus inside it, focus moves to the next control after it, or the one before.
   */
  onClose?: () => void;
  /** Accessible name for the dismiss button. */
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
 * Inline message banner — variant × tone, optional icon, actions and dismissal.
 * Tone is never the only carrier of meaning: the icon and the words say it too,
 * so it still reads for a colorblind user and in forced-colors mode.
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
  onClose,
  closeLabel = "Close",
  className,
  children,
  ref,
  ...props
}: AlertProps) {
  /* Derived here, not as defaults: the React Compiler can't reorder defaults that read
     other props. A danger alert scrolls into view and speaks up unless told otherwise. */
  const reveal = revealProp ?? tone === "danger";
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
          data-slot="alert-title"
          className="font-semibold text-inherit [font-size:inherit]"
        >
          {title}
        </Title>
      )}
      {children && (
        /* Links take the alert's own text color, so they meet its contrast too. */
        <div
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
      data-slot="alert"
      ref={mergedRef}
      role={LIVE_ROLES[live]}
      className={cn(
        "flex",
        sizes.box,
        sizes.gap,
        TEXT[size],
        MESSAGE_TONES[variant][tone],
        RADII[radius],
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
        data-slot="alert-body"
        className={cn("flex min-w-0 flex-1 flex-col", sizes.gap)}
      >
        {/* An announcing alert fills its words in after the region mounts, so screen
            readers hear them; one at rest renders them at once. */}
        {live === "off" ? words : <LiveText>{words}</LiveText>}
        {actions && (
          <div
            data-slot="alert-actions"
            className="flex flex-wrap items-center gap-2"
          >
            <ButtonToneContext value={tone}>{actions}</ButtonToneContext>
          </div>
        )}
      </div>

      {/* The button is taller than a line; it overflows this box into the padding, centered. */}
      {onClose && (
        <span className="flex h-lh shrink-0 items-center">
          <IconButton
            label={closeLabel}
            onClick={onClose}
            variant="ghost"
            tone="neutral"
            size={sizes.dismiss}
            /* currentColor — a fixed tone disappears on a solid surface. */
            className={cn(
              "shrink-0 text-current hover:bg-current/10 focus-visible:outline-current",
              sizes.dismissIcon,
            )}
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
        </span>
      )}
    </div>
  );
}
