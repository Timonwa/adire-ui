"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { IconButton } from "@adire/release/ui/base/icon-button";
import { reflectMode } from "@adire/release/ui/base/theme-script";

type Mode = "light" | "dark";

function subscribeToMode(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-mode"],
  });
  return () => observer.disconnect();
}

const readMode = (): Mode =>
  document.documentElement.getAttribute("data-mode") === "dark"
    ? "dark"
    : "light";

const noSubscribe = () => () => {};
const isOwnTab = () => window.self === window.top;

/** A light and dark switch for a theme preview opened on its own tab. Inside the Themes page's
    frames the page's Previews switch sets the mode, so this renders nothing there. */
export function FullPreviewModeSwitch() {
  const isStandalone = useSyncExternalStore(noSubscribe, isOwnTab, () => false);
  const mode = useSyncExternalStore(subscribeToMode, readMode, () => "light");
  if (!isStandalone) return null;

  const next: Mode = mode === "dark" ? "light" : "dark";
  return (
    /* Starts from the reader's saved mode (ThemeScript) and doesn't save its own: it's a preview. */
    <IconButton
      label={`Preview: ${mode}. Switch to ${next}`}
      variant="outline"
      tone="neutral"
      size="md"
      onClick={() => reflectMode(next)}
      className="fixed end-4 bottom-4 z-50 bg-surface-raised text-text shadow-md"
    >
      {mode === "dark" ? <Moon /> : <Sun />}
    </IconButton>
  );
}
