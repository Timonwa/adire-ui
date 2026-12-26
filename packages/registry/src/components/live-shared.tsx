"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

/**
 * Renders a live region's text one commit after the region mounts, because screen readers
 * often skip a region that arrives with its text already in it. Alert, Toast and the state
 * panels render their words through it; it isn't meant to be used on its own.
 */
export function LiveText({ children }: { children: ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);
  return isMounted ? children : null;
}
