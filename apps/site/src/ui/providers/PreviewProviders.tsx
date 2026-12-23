"use client";

import NextLink from "next/link";
import type { ReactNode } from "react";
import { LinkProvider } from "@/ui/base/link";

export function PreviewProviders({ children }: { children: ReactNode }) {
  return <LinkProvider component={NextLink}>{children}</LinkProvider>;
}
