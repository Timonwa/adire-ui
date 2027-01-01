"use client";

import type { ReactNode } from "react";
import { LinkProvider } from "@/ui/base/link";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";
import { SearchProvider } from "@/ui/providers/SearchProvider";
import { StaticLink } from "@/ui/providers/StaticLink";

export function SiteProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeModeProvider>
      <LinkProvider component={StaticLink}>
        <SearchProvider>{children}</SearchProvider>
      </LinkProvider>
    </ThemeModeProvider>
  );
}
