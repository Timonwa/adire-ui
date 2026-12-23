"use client";

import NextLink from "next/link";
import type { ReactNode } from "react";
import { LinkProvider } from "@adire/release/ui/base/link";

/** The release's providers for the preview frames, wired to Next's link as an app would wire them. */
export function DemoProviders({ children }: { children: ReactNode }) {
  return <LinkProvider component={NextLink}>{children}</LinkProvider>;
}
