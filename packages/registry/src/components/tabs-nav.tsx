import type { ComponentProps, ElementType, ReactNode } from "react";
import { Link } from "@/ui/base/link";
import { cn } from "@/lib/utils/cn";
import {
  TabBadge,
  getTabClasses,
  getTabListClasses,
  type TabsAxes,
} from "@/ui/components/tabs-shared";

export type {
  TabsOrientation,
  TabsSize,
  TabsTone,
} from "@/ui/components/tabs-shared";

export interface TabsNavItem {
  /** Matched against `current` to mark the active route. */
  value: string;
  label: ReactNode;
  href: string;
  icon?: ReactNode;
  /** After the label, and read as part of the link's name ("Inbox 3"). */
  badge?: ReactNode;
  disabled?: boolean;
}

export interface TabsNavProps
  extends Omit<ComponentProps<"nav">, "children">, TabsAxes {
  items: TabsNavItem[];
  /** Accessible name for the nav landmark — translate it. */
  label: string;
  /** `value` of the route currently open. */
  current: string;
  /** Swap in a router link (Next's `Link`) for client-side navigation. */
  linkAs?: ElementType;
}

/**
 * Tabs that navigate: same strip as tabs, but a nav landmark of links with
 * `aria-current="page"` instead of the ARIA tabs pattern. A link that changes
 * the route is navigation, and role="tab" would promise a panel that never
 * appears. Needs no client boundary, so it can sit in a server layout.
 */
export function TabsNav({
  items,
  label,
  current,
  linkAs,
  tone = "primary",
  size = "md",
  orientation = "horizontal",
  fullWidth = false,
  className,
  ...props
}: TabsNavProps) {
  const axes = { tone, size, orientation, fullWidth };

  return (
    <nav
      data-slot="tabs-nav"
      aria-label={label}
      className={className}
      {...props}
    >
      {/* role="list" survives list-none — Safari drops list semantics without it. */}
      <ul
        role="list"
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
                  data-slot="tabs-nav-item"
                  className={cn(styles, "opacity-50")}
                >
                  {item.icon}
                  <span data-slot="tab-label">{item.label}</span>
                  <TabBadge>{item.badge}</TabBadge>
                </span>
              ) : (
                <Link
                  as={linkAs}
                  data-slot="tabs-nav-item"
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(styles, "w-full")}
                >
                  {item.icon}
                  <span data-slot="tab-label">{item.label}</span>
                  <TabBadge>{item.badge}</TabBadge>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
