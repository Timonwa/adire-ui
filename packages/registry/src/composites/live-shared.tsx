"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

/* Nothing to subscribe to: the store only tells a server render or hydration apart. */
const subscribeToNothing = () => () => {};

/**
 * Renders a live region's text one commit after the region mounts, because screen readers
 * often skip a region that arrives with its text already in it. Rendered on the server, or
 * hydrating server HTML, it shows the text at once, so the page has its words without
 * JavaScript. Alert, Toast, and the state panels render their words through it; it isn't
 * meant to be used on its own.
 */
export function LiveText({ children }: { children: ReactNode }) {
  /* The server snapshot is used for the server render and for hydration, so a region that
     was in the server HTML starts filled; one new on the client starts empty. */
  const isFromServer = useSyncExternalStore(
    subscribeToNothing,
    () => false,
    () => true,
  );
  const [isFilled, setIsFilled] = useState(isFromServer);
  useEffect(() => setIsFilled(true), []);
  return isFilled ? children : null;
}
