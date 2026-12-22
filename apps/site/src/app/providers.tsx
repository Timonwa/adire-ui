"use client";

import NextLink from "next/link";
import type { ReactNode } from "react";
import { LinkProvider } from "@/ui/base/link";
import { ThemeModeProvider } from "@/ui/base/theme-mode-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeModeProvider>
      <LinkProvider component={NextLink}>{children}</LinkProvider>
    </ThemeModeProvider>
  );
}
