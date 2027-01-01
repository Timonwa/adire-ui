import { useSyncExternalStore } from "react";

/* The device never changes, so there's nothing to follow; the server draws the Mac's key. */
const followNothing = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Whether shortcuts use ⌘, as on Apple devices, rather than Ctrl. */
export function useHasCommandKey(): boolean {
  return useSyncExternalStore(followNothing, isApple, () => true);
}
