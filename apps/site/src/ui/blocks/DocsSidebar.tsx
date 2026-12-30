"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { PanelLeftClose } from "lucide-react";
import { IconButton } from "@/ui/base/icon-button";
import { Link } from "@/ui/base/link";
import { AccordionItem } from "@/ui/composites/accordion";
import { SearchInput } from "@/ui/composites/search-input";
import type { DocsLink, DocsNav } from "@/lib/types";

/* Next.js serves pages with a trailing slash; the nav's hrefs have none. */
export const normalizePath = (path: string) => path.replace(/\/$/, "") || "/";

const contains = (link: DocsLink, path: string): boolean =>
  normalizePath(link.href) === path ||
  (link.children ?? []).some((child) => contains(child, path));

function matches(link: DocsLink, query: string): boolean {
  return (
    link.title.toLowerCase().includes(query) ||
    (link.children ?? []).some((child) => matches(child, query))
  );
}

const ITEM =
  "block rounded-md px-3 py-1.5 text-muted transition-colors hover:bg-neutral-soft hover:text-text aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-accent-text";

function NavItem({
  link,
  path,
  query,
  onNavigate,
}: {
  link: DocsLink;
  path: string;
  query: string;
  onNavigate?: () => void;
}) {
  const children = (link.children ?? []).filter(
    (child) => !query || matches(child, query),
  );
  return (
    <li>
      {link.external ? (
        <Link
          external
          variant="plain"
          href={link.href}
          externalIcon={null}
          className={ITEM}
        >
          {link.title}
        </Link>
      ) : (
        <Link
          href={link.href}
          onClick={onNavigate}
          aria-current={normalizePath(link.href) === path ? "page" : undefined}
          className={ITEM}
        >
          {link.title}
        </Link>
      )}
      {children.length > 0 && (
        <ul className="ms-3 border-s border-border ps-1">
          {children.map((child) => (
            <NavItem
              key={child.href}
              link={child}
              path={path}
              query={query}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export interface DocsSidebarProps {
  nav: DocsNav;
  label: string;
  /** Desktop only: collapses the sidebar. Left out in the phone's drawer. */
  onHide?: () => void;
  /** Closes the phone's drawer once a link is chosen. */
  onNavigate?: () => void;
}

export function DocsSidebar({
  nav,
  label,
  onHide,
  onNavigate,
}: DocsSidebarProps) {
  const path = normalizePath(usePathname());
  const [find, setFind] = useState("");
  const query = find.trim().toLowerCase();

  const groups = nav.groups
    .map((group) => ({
      ...group,
      links: group.links.filter((link) => !query || matches(link, query)),
    }))
    .filter((group) => group.links.length > 0);

  return (
    <div className="text-sm">
      <div className="mb-3 flex items-center gap-1.5">
        <div className="min-w-0 flex-1">
          <SearchInput
            aria-label="Find in the menu"
            placeholder="Find"
            size="sm"
            className="border-border bg-surface-raised"
            value={find}
            onChange={(event) => setFind(event.currentTarget.value)}
            onClear={() => setFind("")}
          />
        </div>
        {onHide && (
          <IconButton
            label="Hide the sidebar"
            variant="ghost"
            tone="neutral"
            size="sm"
            onClick={onHide}
          >
            <PanelLeftClose />
          </IconButton>
        )}
      </div>
      <nav aria-label={label}>
        {nav.introduction && (!query || matches(nav.introduction, query)) && (
          <ul className="mb-2">
            <NavItem
              link={nav.introduction}
              path={path}
              query={query}
              onNavigate={onNavigate}
            />
          </ul>
        )}
        {groups.map((group, index) =>
          group.flat ? (
            /* A divider only when something comes before it, such as the introduction. */
            <ul
              key={group.id}
              className={
                index > 0 || nav.introduction
                  ? "mt-1 border-t border-border pt-2"
                  : undefined
              }
            >
              {group.links.map((link) => (
                <NavItem
                  key={link.href}
                  link={link}
                  path={path}
                  query={query}
                  onNavigate={onNavigate}
                />
              ))}
            </ul>
          ) : (
            <AccordionItem
              /* Remounted when a search starts or ends, so every group opens to show its matches. */
              key={`${group.id}-${query ? "found" : "browse"}`}
              title={group.title}
              headingLevel={2}
              defaultOpen={
                Boolean(query) ||
                group.links.some((link) => contains(link, path))
              }
              variant="soft"
              tone="neutral"
              size="sm"
              className="rounded-none border-t border-border bg-transparent pt-1 pb-2 [&>[data-slot=accordion-content]]:p-0 [&>[data-slot=accordion-trigger]]:rounded-md [&>[data-slot=accordion-trigger]]:px-3 [&>[data-slot=accordion-trigger]]:py-2 [&>[data-slot=accordion-trigger]]:text-2xs [&>[data-slot=accordion-trigger]]:font-semibold [&>[data-slot=accordion-trigger]]:tracking-[0.08em] [&>[data-slot=accordion-trigger]]:text-subtle [&>[data-slot=accordion-trigger]]:uppercase [&>[data-slot=accordion-trigger]]:hover:text-text"
            >
              <ul>
                {group.links.map((link) => (
                  <NavItem
                    key={link.href}
                    link={link}
                    path={path}
                    query={query}
                    onNavigate={onNavigate}
                  />
                ))}
              </ul>
            </AccordionItem>
          ),
        )}
        {query &&
          groups.length === 0 &&
          !(nav.introduction && matches(nav.introduction, query)) && (
            <p className="px-3 py-2 text-muted">No page matches “{find}”.</p>
          )}
      </nav>
    </div>
  );
}
