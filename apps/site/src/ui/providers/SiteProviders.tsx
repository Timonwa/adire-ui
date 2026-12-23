"use client";

import NextLink from "next/link";
import type { ReactNode } from "react";
import { LinkProvider } from "@/ui/base/link";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";
import { SearchProvider } from "@/ui/providers/SearchProvider";

export function SiteProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeModeProvider>
      <LinkProvider component={NextLink}>
        <SearchProvider>{children}</SearchProvider>
      </LinkProvider>
    </ThemeModeProvider>
  );
}
