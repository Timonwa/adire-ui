"use client";

import { useId, useRef, useState } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { Link } from "@/ui/base/link";
import { useAnchoredPanel } from "@/lib/utils/anchor";
import { cn } from "@/lib/utils/cn";
import { useDismiss } from "@/lib/utils/dismiss";
import { FOCUS_RING, PANEL, TEXT_CLASSES, type Size } from "@/lib/utils/scales";

/** A value of `size`: the bar's and the panels' padding and text, from `xs` to `3xl`. */
export type NavigationMenuSize = Size;

/** One link in a group's panel. */
export interface NavigationMenuLink {
  /** The link's text. */
  label: ReactNode;
  /** Where the link goes. */
  href: string;
  /** A second line under the label, saying what the page holds. */
  description?: ReactNode;
}

/** One item in the bar: a link of its own, or a group whose button opens a panel of links. */
export interface NavigationMenuItem {
  /** A unique id for the item, used as its React key. */
  id: string;
  /** The item's text in the bar. */
  label: ReactNode;
  /** Makes the item a link of its own. Leave it out for a group with `links`. */
  href?: string;
  /** Makes the item a group: its button opens a panel of these links. */
  links?: readonly NavigationMenuLink[];
}

const BAR_ITEM: Record<NavigationMenuSize, string> = {
  xs: "px-2 py-1",
  sm: "px-2.5 py-1.5",
  md: "px-3 py-2",
  lg: "px-3.5 py-2.5",
  xl: "px-4 py-3",
  "2xl": "px-5 py-3.5",
  "3xl": "px-6 py-4",
};

/** NavigationMenu's props, plus every `<nav>` attribute. */
export interface NavigationMenuProps extends Omit<
  ComponentProps<"nav">,
  "children"
> {
  /** The bar's items, in order. */
  items: readonly NavigationMenuItem[];
  /**
   * The landmark's accessible name, which tells it apart from the page's other navigation.
   * @default "Main"
   */
  label?: string;
  /** The current page's address: the link with this `href` is marked as the current page. */
  currentHref?: string;
  /** Sets the bar's and the panels' padding and text together. */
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
      <button
        ref={buttonRef}
        type="button"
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
          "group inline-flex items-center gap-1 rounded-sm font-medium text-nav-item transition-colors duration-fast hover:text-nav-item-hover aria-expanded:text-text",
          /* A group holding the current page is underlined, so the reader sees where they are. */
          holdsCurrent && "underline decoration-2 underline-offset-4",
          FOCUS_RING,
          BAR_ITEM[size],
        )}
      >
        {item.label}
        {CHEVRON}
      </button>
      {/* After its button in the page's order, so Tab moves from the button into the links. */}
      <div
        ref={panelRef}
        id={panelId}
        popover="manual"
        /* A group's panel of links. */
        data-slot="navigation-menu-panel"
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onClose();
            buttonRef.current?.focus();
          }
        }}
        className={cn(
          "absolute inset-auto m-0 min-w-56 rounded-md p-1.5",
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
                className={cn(
                  "flex flex-col rounded-sm px-3 py-2 text-text no-underline hover:bg-neutral-soft",
                  "aria-[current=page]:font-semibold aria-[current=page]:text-accent-text",
                  FOCUS_RING,
                )}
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
 * links. It's the ARIA disclosure navigation pattern, not a menu: every item is a real
 * link or button in the Tab order, one panel opens at a time, and Escape closes it.
 * The current page is marked with `aria-current`.
 */
export function NavigationMenu({
  items,
  label = "Main",
  currentHref,
  size = "md",
  className,
  ...props
}: NavigationMenuProps) {
  const id = useId();
  const navRef = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const close = () => setOpenId(null);
  /* Closes the open panel on a press or focus outside the nav, so it never hangs over the page. */
  useDismiss([navRef], { open: openId !== null, onDismiss: close });

  return (
    <nav
      {...props}
      ref={navRef}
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
              <Link
                href={item.href ?? "#"}
                /* A link of its own in the bar. */
                data-slot="navigation-menu-link"
                aria-current={item.href === currentHref ? "page" : undefined}
                className={cn(
                  "inline-flex rounded-sm font-medium text-nav-item no-underline transition-colors duration-fast hover:text-nav-item-hover",
                  "aria-[current=page]:text-text aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-4",
                  FOCUS_RING,
                  BAR_ITEM[size],
                )}
              >
                {item.label}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
