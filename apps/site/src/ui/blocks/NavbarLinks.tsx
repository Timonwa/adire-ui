"use client";

import { usePathname } from "next/navigation";
import { Button } from "@/ui/base/button";
import { MAIN_NAV } from "@/lib/constants";
import { getNavSection } from "@/lib/utils";

/** Docs, Components, CLI and Create, with the section the reader is in marked current. */
export function NavbarLinks() {
  const section = getNavSection(usePathname());
  return (
    <ul className="ms-2 hidden items-center gap-1 text-sm lg:flex">
      {MAIN_NAV.map((link) => (
        <li key={link.href}>
          <Button
            href={link.href}
            variant="ghost"
            tone="neutral"
            size="sm"
            aria-current={link.section === section ? "page" : undefined}
            className="font-normal aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-accent-text"
          >
            {link.title}
          </Button>
        </li>
      ))}
    </ul>
  );
}
