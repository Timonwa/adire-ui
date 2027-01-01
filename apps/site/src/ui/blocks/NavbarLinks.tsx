"use client";

import { usePathname } from "next/navigation";
import { NavigationMenu } from "@/ui/composites/navigation-menu";
import { MAIN_NAV } from "@/lib/constants";
import { getNavSection } from "@/lib/utils";

const ITEMS = MAIN_NAV.map((link) => ({
  id: link.section,
  label: link.title,
  href: link.href,
}));

/** The main links, with the section the reader is in marked current. */
export function NavbarLinks() {
  const section = getNavSection(usePathname());
  return (
    <NavigationMenu
      items={ITEMS}
      size="sm"
      /* Any page of a section marks its link, not only the page the link opens. */
      currentHref={MAIN_NAV.find((link) => link.section === section)?.href}
      className="ms-2 hidden shrink-0 lg:block"
    />
  );
}
