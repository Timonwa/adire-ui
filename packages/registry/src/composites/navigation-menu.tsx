"use client";

import { useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { Button } from "@/ui/base/button";
import { Link } from "@/ui/base/link";
import { useAnchoredPanel } from "@/lib/utils/anchor";
import { getRowClasses } from "@/lib/utils/button-classes";
import { cn } from "@/lib/utils/cn";
import { useDismiss } from "@/lib/utils/dismiss";
import { useMergedRefs } from "@/lib/utils/refs";
import {
  INNER_RADIUS_CLASSES,
  PANEL,
  TEXT_CLASSES,
  type Size,
  POPOVER_RESET,
} from "@/lib/utils/scales";

/** A value of `size`: the bar's padding and text, and the panels' text, from `xs` to `3xl`. */
export type NavigationMenuSize = Size;

/** One link in a group's panel. */
export interface NavigationMenuLink {
  /** The link's text. It names the page the link opens. */
  label: ReactNode;
  /** The address the link goes to. It's also the link's React key, so give each link in a group its own. */
  href: string;
  /** A second line under the label, saying what the page holds. */
  description?: ReactNode;
}

/** One item in the bar: a link of its own, or a group whose button opens a panel of links. */
export interface NavigationMenuItem {
  /** A unique id for the item, used as its React key. */
  id: string;
  /** The text of the link, or of the group's button. */
  label: ReactNode;
  /** The address of a link of its own. A group with `links` ignores it. */
  href?: string;
  /** Makes the item a group: a button that opens a panel of these links. */
  links?: readonly NavigationMenuLink[];
}

/** NavigationMenu's props, plus every `<nav>` attribute, which goes to the navigation landmark. */
export interface NavigationMenuProps extends Omit<
  ComponentProps<"nav">,
  "children"
> {
  /** The bar's items, in order: each a link with `href`, or a group with `links`. */
  items: readonly NavigationMenuItem[];
  /**
   * The navigation landmark's name for screen readers, which tells it apart from the page's other navigation. It isn't shown.
   * @default "Main"
   */
  label?: string;
  /** The current page's address. The link with exactly this `href` is marked as the current page, and its group's button is underlined. */
  currentHref?: string;
  /** Sets the bar's padding and text size, and the text size in the panels. */
  size?: NavigationMenuSize;
}

const CHEVRON = (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-[1em] shrink-0 transition-transform duration-fast group-aria-expanded:rotate-180"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

interface GroupProps {
  item: NavigationMenuItem;
  links: readonly NavigationMenuLink[];
  panelId: string;
  open: boolean;
  currentHref?: string;
  size: NavigationMenuSize;
  onToggle: () => void;
  onClose: () => void;
}

/* One group: its button and the panel of links it shows and hides. */
function NavigationMenuGroup({
  item,
  links,
  panelId,
  open,
  currentHref,
  size,
  onToggle,
  onClose,
}: GroupProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useAnchoredPanel(buttonRef, panelRef, { open, gap: 6 });
  const holdsCurrent = links.some((link) => link.href === currentHref);

  return (
    <li className="relative">
      <Button
        ref={buttonRef}
        variant="ghost"
        tone="neutral"
        size={size}
        end={CHEVRON}
        /* A group's button, which shows and hides its links. */
        data-slot="navigation-menu-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            onClose();
          }
        }}
        className={cn(
          "group aria-expanded:bg-neutral-soft-hover aria-expanded:text-text",
          /* A group holding the current page is underlined, so the reader sees where they are. */
          holdsCurrent && "underline decoration-2 underline-offset-4",
        )}
      >
        {item.label}
      </Button>
      {/* After its button in the page's order, so Tab moves from the button into the links. */}
      <div
        ref={panelRef}
        id={panelId}
        popover="manual"
        /* A group's panel, which holds its links. */
        data-slot="navigation-menu-panel"
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onClose();
            buttonRef.current?.focus();
          }
        }}
        className={cn(
          `${POPOVER_RESET} min-w-56 rounded-md p-1.5`,
          PANEL,
          TEXT_CLASSES[size],
          !open && "hidden",
        )}
      >
        <ul className="flex flex-col">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                /* One link in a group's panel. */
                data-slot="navigation-menu-panel-link"
                aria-current={link.href === currentHref ? "page" : undefined}
                onClick={onClose}
                className={getRowClasses({
                  className: cn(
                    "flex-col items-start px-3 py-2 aria-[current=page]:font-semibold aria-[current=page]:text-accent-text",
                    INNER_RADIUS_CLASSES.md,
                  ),
                })}
              >
                <span>{link.label}</span>
                {link.description && (
                  <span className="text-[0.85em] font-normal text-muted">
                    {link.description}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/**
 * A site's header navigation: links in a bar, and groups whose buttons show a panel of
 * links. It follows the ARIA disclosure navigation pattern, not the menu pattern: every
 * item is a real link or button in the Tab order, one panel opens at a time, and Escape closes it.
 * The current page is marked with `aria-current`.
 */
export function NavigationMenu({
  items,
  label = "Main",
  currentHref,
  size = "md",
  className,
  ref,
  ...props
}: NavigationMenuProps) {
  const id = useId();
  const navRef = useRef<HTMLElement>(null);
  const mergedRef = useMergedRefs(navRef, ref);
  const [openId, setOpenId] = useState<string | null>(null);
  const close = () => setOpenId(null);
  /* Closes the open panel on a press or focus outside the nav, so it never hangs over the page. */
  useDismiss([navRef], { open: openId !== null, onDismiss: close });

  return (
    <nav
      {...props}
      ref={mergedRef}
      aria-label={label}
      /* The navigation landmark. It takes `className`. */
      data-slot="navigation-menu"
      className={cn(TEXT_CLASSES[size], className)}
    >
      <ul
        /* The bar of items. */
        data-slot="navigation-menu-list"
        className="flex flex-wrap items-center gap-1"
      >
        {items.map((item) =>
          item.links ? (
            <NavigationMenuGroup
              key={item.id}
              item={item}
              links={item.links}
              panelId={`${id}-${item.id}`}
              open={openId === item.id}
              currentHref={currentHref}
              size={size}
              onToggle={() => setOpenId(openId === item.id ? null : item.id)}
              onClose={close}
            />
          ) : (
            <li key={item.id}>
              <Button
                variant="ghost"
                tone="neutral"
                size={size}
                href={item.href ?? "#"}
                /* A link of its own in the bar. */
                data-slot="navigation-menu-link"
                aria-current={item.href === currentHref ? "page" : undefined}
                className="aria-[current=page]:text-text aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4"
              >
                {item.label}
              </Button>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
