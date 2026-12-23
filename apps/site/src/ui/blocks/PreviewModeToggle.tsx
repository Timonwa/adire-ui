"use client";

import { ThemeToggle } from "@/ui/components/theme-toggle";
import type { PreviewMode } from "@/lib/constants";

/** The preview's own light and dark, apart from the page's. */
export function PreviewModeToggle({
  mode,
  onModeChange,
}: {
  mode: PreviewMode;
  onModeChange: (mode: PreviewMode) => void;
}) {
  return (
    <ThemeToggle
      variant="button"
      modes={["light", "dark"]}
      mode={mode}
      onModeChange={(next) => {
        if (next === "light" || next === "dark") onModeChange(next);
      }}
      label="Preview"
      size="xs"
    />
  );
}
