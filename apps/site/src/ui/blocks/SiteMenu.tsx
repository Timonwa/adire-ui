"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/ui/base/button";
import { IconButton } from "@/ui/base/icon-button";
import { Link } from "@/ui/base/link";
import { List, ListItem } from "@/ui/base/list";
import { useThemeMode } from "@/ui/base/theme-mode-provider";
import { FOOTER_LINK } from "@/ui/blocks/Footer";
import { Drawer } from "@/ui/composites/drawer";
import { ThemeModeToggle } from "@/ui/composites/theme-mode-toggle";
import {
  DISCUSSIONS_URL,
  GITHUB_URL,
  SITE_NAME,
  X_URL,
  ROUTES,
} from "@/lib/config";
import { MAIN_NAV } from "@/lib/constants";
import { getNavSection } from "@/lib/utils";

/** The phone's site menu: the main links, the mode, and the links the footer also holds. */
export function SiteMenu() {
  const [open, setOpen] = useState(false);
  const section = getNavSection(usePathname());
  const { resolvedMode, setMode } = useThemeMode();
  return (
    <>
      <IconButton
        label="Menu"
        variant="ghost"
        tone="neutral"
        size="sm"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="lg:hidden"
      >
        <Menu />
      </IconButton>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="Menu"
        edge="top"
        size="md"
        /* Sized to its content, not the depth ladder's cap, which cut the footer off on
           phones; the screen's height still caps it, and the body scrolls under the header. */
        className="max-h-dvh"
      >
        <nav aria-label="Site">
          <List marker="none" className="gap-1">
            {MAIN_NAV.map((link) => (
              <ListItem key={link.href}>
                <Button
                  href={link.href}
                  variant={link.section === section ? "soft" : "ghost"}
                  tone={link.section === section ? "primary" : "neutral"}
                  size="lg"
                  fullWidth
                  justify="start"
                  onClick={() => setOpen(false)}
                  aria-current={link.section === section ? "page" : undefined}
                >
                  {link.title}
                </Button>
              </ListItem>
            ))}
          </List>
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm sm:hidden">
          {/* Closes the menu first: iOS Safari leaves a frame that repaints while inert untouchable. */}
          <ThemeModeToggle
            variant="segmented"
            modes={["light", "dark"]}
            mode={resolvedMode}
            onModeChange={(next) => {
              setMode(next);
              setOpen(false);
            }}
            size="sm"
          />
        </div>
        <div className="mt-4 border-t border-border pt-4">
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            <Link
              external
              variant="plain"
              href={GITHUB_URL}
              externalIcon={null}
              className={FOOTER_LINK}
            >
              GitHub
            </Link>
            <Link
              external
              variant="plain"
              href={DISCUSSIONS_URL}
              externalIcon={null}
              className={FOOTER_LINK}
            >
              Discussions
            </Link>
            <Link
              href={ROUTES.site.changelog}
              onClick={() => setOpen(false)}
              className={FOOTER_LINK}
            >
              Changelog
            </Link>
            <Link
              external
              variant="plain"
              href={X_URL}
              externalIcon={null}
              className={FOOTER_LINK}
            >
              X
            </Link>
          </div>
          <p className="mt-3 text-xs text-subtle">
            © {new Date().getFullYear()} {SITE_NAME}. Open source under the MIT
            license.
          </p>
        </div>
      </Drawer>
    </>
  );
}
