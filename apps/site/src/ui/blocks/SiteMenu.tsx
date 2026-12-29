"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/ui/base/button";
import { ExternalLink } from "@/ui/base/external-link";
import { IconButton } from "@/ui/base/icon-button";
import { Link } from "@/ui/base/link";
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
        onClose={() => setOpen(false)}
        title="Menu"
        edge="top"
        size="md"
        /* Sized to its content, not the depth ladder's cap, which cut the footer off on
           phones; the screen's height still caps it, and the body scrolls under the header. */
        className="max-h-dvh"
      >
        <nav aria-label="Site">
          <ul className="flex flex-col text-base">
            {MAIN_NAV.map((link) => (
              <li
                key={link.href}
                className="border-b border-border last:border-b-0"
              >
                <Button
                  href={link.href}
                  variant="ghost"
                  tone="neutral"
                  fullWidth
                  onClick={() => setOpen(false)}
                  aria-current={link.section === section ? "page" : undefined}
                  className="h-12 justify-start text-base font-normal text-text aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium aria-[current=page]:text-accent-text"
                >
                  {link.title}
                </Button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm sm:hidden">
          {/* Closes the menu first: iOS Safari leaves a frame that repaints while inert untouchable. */}
          <ThemeModeToggle
            variant="button"
            modes={["light", "dark"]}
            mode={resolvedMode}
            onModeChange={(next) => {
              setMode(next);
              setOpen(false);
            }}
            showLabel
            showNextMode
            labels={{ light: "Light mode", dark: "Dark mode" }}
            size="sm"
            radius="md"
            /* Drawn as the action, outlined, in the links' weight rather than a quieter ghost. */
            className="border border-border px-2.5 font-normal text-text"
          />
        </div>
        <div className="mt-4 border-t border-border pt-4">
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <ExternalLink
              variant="none"
              href={GITHUB_URL}
              hideIcon
              className={FOOTER_LINK}
            >
              GitHub
            </ExternalLink>
            <ExternalLink
              variant="none"
              href={DISCUSSIONS_URL}
              hideIcon
              className={FOOTER_LINK}
            >
              Discussions
            </ExternalLink>
            <Link
              href={ROUTES.site.changelog}
              onClick={() => setOpen(false)}
              className={FOOTER_LINK}
            >
              Changelog
            </Link>
            <ExternalLink
              variant="none"
              href={X_URL}
              hideIcon
              className={FOOTER_LINK}
            >
              X
            </ExternalLink>
          </div>
          <p className="mt-3 text-xs text-subtle">
            © 2026 {SITE_NAME}. Released under the MIT license.
          </p>
        </div>
      </Drawer>
    </>
  );
}
