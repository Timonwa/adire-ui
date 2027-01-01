"use client";

import { useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { IconButton } from "@/ui/base/icon-button";
import { setModeAttribute } from "@/ui/base/theme-mode-script";
import { VisuallyHidden } from "@/ui/base/visually-hidden";
import type { PreviewMode } from "@/lib/constants";

function subscribeToMode(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-mode"],
  });
  return () => observer.disconnect();
}

const readMode = (): PreviewMode =>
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
  const [announcement, setAnnouncement] = useState("");
  if (!isStandalone) return null;

  const next: PreviewMode = mode === "dark" ? "light" : "dark";
  return (
    /* Starts from the reader's saved mode (ThemeModeScript) and doesn't save its own: it's a preview. */
    <>
      <IconButton
        label={`Preview: ${mode}. Switch to ${next}`}
        variant="outline"
        onClick={() => {
          setModeAttribute(next);
          setAnnouncement(`Preview: ${next}`);
        }}
        className="fixed end-4 bottom-4 z-50 bg-surface-raised shadow-2"
      >
        {mode === "dark" ? <Moon /> : <Sun />}
      </IconButton>
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
    </>
  );
}
