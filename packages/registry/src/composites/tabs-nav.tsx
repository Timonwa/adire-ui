import type { ComponentProps, ElementType, ReactNode } from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import {
  TabBadge,
  getTabClasses,
  getTabListClasses,
  type TabsAxes,
} from "@/ui/composites/tabs-shared";

export { TABS_ORIENTATIONS, TABS_VARIANTS } from "@/ui/composites/tabs-shared";
export type {
  TabsOrientation,
  TabsSize,
  TabsVariant,
} from "@/ui/composites/tabs-shared";

/** One link in the row, as an entry in `items`. */
export interface TabsNavItem {
  /** The link's unique id. The one that matches `current` is marked as the page the reader is on. */
  value: string;
  /** The text on the link. */
  label: ReactNode;
  /** The address the link goes to. */
  href: string;
  /** An icon before the label, sized to match `size`. Add `aria-hidden` to it, because the label names the link. */
  icon?: ReactNode;
  /** A count or status after the label, such as a Badge. It's read as part of the link's name ("Inbox 3"). */
  badge?: ReactNode;
  /** Keeps the entry in the row as a disabled link, with no address and no Tab stop. */
  disabled?: boolean;
}

/** TabsNav's props, plus every other `<nav>` attribute, which goes to the navigation landmark. */
export interface TabsNavProps
  extends Omit<ComponentProps<"nav">, "children">, TabsAxes {
  /** The links, in order, each with its label and address. */
  items: TabsNavItem[];
  /** The navigation landmark's name for screen readers, such as "Account sections". It isn't shown. */
  label: string;
  /** The `value` of the item for the page the reader is on. Its link looks selected and has `aria-current="page"`. A value that matches no item marks none. */
  current: string;
  /**
   * Replaces the router link for every link in the row, such as `"a"` so the browser handles the addresses.
   * @default LinkProvider's link, or "a"
   */
  linkAs?: ElementType;
}

/**
 * A row of links that looks like Tabs, for sections that are separate pages. It renders a
 * `<nav>` landmark with the current page's link marked `aria-current="page"`, not the ARIA
 * tabs pattern, since there's no panel to show. Its file has no `"use client"`, so a server
 * component can render it.
 */
export function TabsNav({
  items,
  label,
  current,
  linkAs,
  size = "md",
  orientation = "horizontal",
  fullWidth = false,
  variant = "line",
  className,
  ...props
}: TabsNavProps) {
  const axes = { size, orientation, fullWidth, variant };

  return (
    <nav
      /* The navigation landmark around the links. */
      data-slot="tabs-nav"
      aria-label={label}
      className={className}
      {...props}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ul
        role="list"
        /* The list holding the links. */
        data-slot="tabs-nav-list"
        className={cn(getTabListClasses(axes), "list-none")}
      >
        {items.map((item) => {
          const isCurrent = item.value === current;
          const styles = getTabClasses({ ...axes, selected: isCurrent });

          return (
            <li
              key={item.value}
              className={cn(
                "flex",
                fullWidth && orientation === "horizontal" && "flex-1",
              )}
            >
              {item.disabled ? (
                /* The link role makes a reader say "link, disabled"; a hrefless <a>
                   would be read as plain text, and isn't focusable either. */
                <span
                  role="link"
                  aria-disabled="true"
                  /* One link, or a disabled entry with no address. */
                  data-slot="tabs-nav-item"
                  className={cn(styles, "opacity-50")}
                >
                  {item.icon}
                  <span
                    /* The link's label text. */
                    data-slot="tabs-nav-item-label"
                  >
                    {item.label}
                  </span>
                  <TabBadge
                    /* The box holding a link's badge, after its label. */
                    data-slot="tabs-nav-item-badge"
                  >
                    {item.badge}
                  </TabBadge>
                </span>
              ) : (
                <Link
                  as={linkAs}
                  /* One link, or a disabled entry with no address. */
                  data-slot="tabs-nav-item"
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(styles, "w-full")}
                >
                  {item.icon}
                  <span
                    /* The link's label text. */
                    data-slot="tabs-nav-item-label"
                  >
                    {item.label}
                  </span>
                  <TabBadge
                    /* The box holding a link's badge, after its label. */
                    data-slot="tabs-nav-item-badge"
                  >
                    {item.badge}
                  </TabBadge>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
