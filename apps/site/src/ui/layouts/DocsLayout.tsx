"use client";

import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { PanelLeftOpen } from "lucide-react";
import { IconButton } from "@/ui/base/icon-button";
import { Drawer } from "@/ui/composites/drawer";
import type { DocsNav } from "@/lib/types";
import { getSidebar, getSidebarTitle } from "@/lib/utils";
import {
  DocsSidebar,
  normalizePath,
  showCurrentLink,
} from "@/ui/blocks/DocsSidebar";

interface DocsLayoutValue {
  openSidebar: () => void;
}

const DocsLayoutContext = createContext<DocsLayoutValue | null>(null);

/** Opens the phone's docs sidebar, from the bar each docs page renders under the header. */
export function useDocsLayout(): DocsLayoutValue {
  const value = use(DocsLayoutContext);
  if (!value) throw new Error("useDocsLayout must be used inside DocsLayout.");
  return value;
}

export function DocsLayout({
  nav,
  children,
}: {
  nav: DocsNav;
  children: ReactNode;
}) {
  const [isHidden, setIsHidden] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const path = normalizePath(usePathname());
  const sidebar = getSidebar(nav, path);
  const title = getSidebarTitle(path);
  const drawerRef = useRef<HTMLDialogElement>(null);

  /* The sidebar does this itself when it mounts, but in the drawer nothing can scroll until it opens. */
  useEffect(() => {
    if (isDrawerOpen && drawerRef.current) showCurrentLink(drawerRef.current);
  }, [isDrawerOpen]);

  return (
    <DocsLayoutContext value={{ openSidebar: () => setIsDrawerOpen(true) }}>
      {/* The page reads data-sidebar to take the sidebar's width when it's hidden (DocsPage). */}
      <div
        data-sidebar={isHidden ? "hidden" : "shown"}
        className="group/docs flex"
      >
        {!isHidden && (
          <aside
            aria-label={`${title} sidebar`}
            className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[17rem] shrink-0 self-start overflow-y-auto border-e border-border px-4 pt-4 pb-8 lg:block"
          >
            <DocsSidebar
              nav={sidebar}
              label={title}
              onHide={() => setIsHidden(true)}
            />
          </aside>
        )}
        <div className="relative min-w-0 flex-1">
          {isHidden && (
            <IconButton
              label="Show the sidebar"
              variant="outline"
              tone="neutral"
              size="sm"
              onClick={() => setIsHidden(false)}
              className="fixed start-4 top-[7.5rem] z-[5] hidden bg-surface-raised shadow-2 lg:inline-flex xl:top-20"
            >
              <PanelLeftOpen />
            </IconButton>
          )}
          {children}
        </div>
      </div>
      <Drawer
        ref={drawerRef}
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        title={title}
        edge="start"
        depth="sm"
        size="sm"
      >
        <DocsSidebar
          nav={sidebar}
          label={title}
          onNavigate={() => setIsDrawerOpen(false)}
        />
      </Drawer>
    </DocsLayoutContext>
  );
}
