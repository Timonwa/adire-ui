"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

/**
 * The text of a live region, put in one commit after the region mounts. Screen readers
 * announce a region's text when it changes, and a region that arrives already full is
 * often read by none of them, so an announcing panel renders its words through this.
 * Installed with the components that announce; not meant to be used directly.
 */
export function LiveText({ children }: { children: ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);
  return isMounted ? children : null;
}
