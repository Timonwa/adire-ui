"use client";

import type { ReactNode } from "react";
import { LinkProvider } from "@/ui/base/link";
import { StaticLink } from "@/ui/providers/StaticLink";

/** Adire UI's providers for the preview frames, wired to Next.js's link as an app would wire them. */
export function DemoProviders({ children }: { children: ReactNode }) {
  return <LinkProvider component={StaticLink}>{children}</LinkProvider>;
}
