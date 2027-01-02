"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { PanelLeftClose } from "lucide-react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { Link } from "@/ui/base/link";
import { List, ListItem } from "@/ui/base/list";
import { AccordionItem } from "@/ui/composites/accordion";
import { SearchInput } from "@/ui/composites/search-input";
import { useSearch } from "@/ui/providers/SearchProvider";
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

/* Plain links, since the library has no side navigation: a Button's weight is too much for a list this long.
   The focus ring is inside the edge, where an open group would clip it. */
const ITEM =
  "block rounded-md px-3 py-1.5 text-muted transition-colors hover:bg-neutral-soft hover:text-text focus-visible:-outline-offset-2 aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-accent-text";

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
    <ListItem>
      <Link
        href={link.href}
        className={ITEM}
        {...(link.external
          ? { external: true, externalIcon: null }
          : {
              onClick: onNavigate,
              "aria-current":
                normalizePath(link.href) === path ? "page" : undefined,
            })}
      >
        {link.title}
      </Link>
      {children.length > 0 && (
        <div className="ms-3 border-s border-border ps-1">
          <NavList
            links={children}
            path={path}
            query={query}
            onNavigate={onNavigate}
          />
        </div>
      )}
    </ListItem>
  );
}

function NavList({
  links,
  ...props
}: {
  links: DocsLink[];
  path: string;
  query: string;
  onNavigate?: () => void;
}) {
  return (
    <List marker="none" size="sm" className="gap-0">
      {links.map((link) => (
        <NavItem key={link.href} link={link} {...props} />
      ))}
    </List>
  );
}

/* Centers the current page's link in the box the sidebar scrolls in, when it's out of view.
   Scrolled by hand, not scrollIntoView, which could move the page as well. */
export function showCurrentLink(sidebar: HTMLElement) {
  const link = sidebar.querySelector("[aria-current=page]");
  let box = link?.parentElement;
  while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY))
    box = box.parentElement;
  if (!link || !box) return;
  const linkRect = link.getBoundingClientRect();
  const boxRect = box.getBoundingClientRect();
  if (linkRect.top >= boxRect.top && linkRect.bottom <= boxRect.bottom) return;
  box.scrollTop += linkRect.top - boxRect.top - box.clientHeight / 2;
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
  const { openSearch } = useSearch();
  const [find, setFind] = useState("");
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sidebarRef.current) showCurrentLink(sidebarRef.current);
  }, [path]);

  const query = find.trim().toLowerCase();

  const groups = nav.groups
    .map((group) => ({
      ...group,
      links: group.links.filter((link) => !query || matches(link, query)),
    }))
    .filter((group) => group.links.length > 0);

  const list = { path, query, onNavigate };

  return (
    <div ref={sidebarRef} className="text-sm">
      <div className="mb-3 flex items-center gap-1.5">
        <div className="min-w-0 flex-1">
          <SearchInput
            aria-label={`Find in ${label}`}
            placeholder={`Find in ${label}`}
            size="sm"
            className="bg-surface-raised"
            value={find}
            onChange={(event) => setFind(event.currentTarget.value)}
            onClear={() => setFind("")}
          />
        </div>
        {onHide && (
          <IconButton label="Hide the sidebar" size="sm" onClick={onHide}>
            <PanelLeftClose />
          </IconButton>
        )}
      </div>
      <nav aria-label={label}>
        {nav.introduction && (!query || matches(nav.introduction, query)) && (
          <div className="mb-2">
            <NavList links={[nav.introduction]} {...list} />
          </div>
        )}
        {groups.map((group, index) =>
          group.flat ? (
            /* A divider only when something comes before it, such as the introduction. */
            <div
              key={group.id}
              className={
                index > 0 || nav.introduction
                  ? "border-t border-border pt-2"
                  : undefined
              }
            >
              <NavList links={group.links} {...list} />
            </div>
          ) : (
            <div key={group.id} className="border-t border-border">
              <AccordionItem
                /* Remounted when a search starts or ends, so every group opens to show its matches. */
                key={query ? "found" : "browse"}
                title={
                  <span className="text-2xs font-semibold tracking-[0.08em] text-subtle uppercase">
                    {group.title}
                  </span>
                }
                headingLevel={2}
                defaultOpen={
                  Boolean(query) ||
                  group.links.some((link) => contains(link, path))
                }
                variant="plain"
                size="sm"
              >
                {/* Out to the panel's edges, so the links line up with the group's title. */}
                <div className="-mx-3">
                  <NavList links={group.links} {...list} />
                </div>
              </AccordionItem>
            </div>
          ),
        )}
        {query &&
          groups.length === 0 &&
          !(nav.introduction && matches(nav.introduction, query)) && (
            <div className="px-3 py-2 text-muted">
              <p className="mb-2">No match in {label}.</p>
              <Button
                variant="outline"
                size="sm"
                className="bg-surface-raised"
                onClick={() => {
                  /* Closes the phone's drawer, which would still be open over the page a result leads to. */
                  onNavigate?.();
                  openSearch();
                }}
              >
                Search all docs
              </Button>
            </div>
          )}
      </nav>
    </div>
  );
}
