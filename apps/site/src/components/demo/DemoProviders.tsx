"use client";

import type { ReactNode } from "react";
import { LinkProvider } from "@adire/release/ui/base/link";
import { StaticLink } from "@/ui/providers/StaticLink";

/** The release's providers for the preview frames, wired to Next's link as an app would wire them. */
export function DemoProviders({ children }: { children: ReactNode }) {
  return <LinkProvider component={StaticLink}>{children}</LinkProvider>;
}
