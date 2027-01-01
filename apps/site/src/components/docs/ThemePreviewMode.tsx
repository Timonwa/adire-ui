"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { useThemeMode } from "@/ui/base/theme-mode-provider";
import { ThemeModeToggle } from "@/ui/composites/theme-mode-toggle";
import { PreviewStage } from "@/ui/blocks/PreviewStage";
import type { PreviewMode } from "@/lib/constants";
import { getThemePreviewUrl } from "@/lib/utils";

/* Undefined until the reader picks a mode, so every preview follows the page until then. */
const ChosenModeContext = createContext<PreviewMode | undefined>(undefined);

/** One light and dark switch above the Themes page's list, for every preview in it. */
export function ThemePreviewModeScope({ children }: { children: ReactNode }) {
  const pageMode = useThemeMode().resolvedMode;
  const [chosenMode, setChosenMode] = useState<PreviewMode>();

  return (
    <ChosenModeContext value={chosenMode}>
      {/* Pinned under the navbar (65px) and, below xl, the phone's PageBar (44px more), so the switch
          stays in reach down the list; it lets go when the list ends. Under PageBar's z-10 list. */}
      <div className="sticky top-[6.8125rem] z-[5] flex items-center justify-end gap-3 border-b border-border bg-bg py-2.5 xl:top-[4.0625rem]">
        {/* The switch names itself "Previews" for screen readers; this shows it beside the switch. */}
        <span aria-hidden="true" className="text-sm font-medium text-text">
          Previews
        </span>
        <ThemeModeToggle
          modes={["light", "dark"]}
          mode={chosenMode ?? pageMode}
          onModeChange={(next) => {
            if (next === "light" || next === "dark") setChosenMode(next);
          }}
          label="Previews"
          size="xs"
        />
      </div>
      {children}
    </ChosenModeContext>
  );
}

/** Indigo House in one theme, in the mode the switch above the list chose. Out of the Tab order:
    a dashboard per theme would bury the page's own controls, and each has a link to open it on its own. */
export function ThemePreviewFrame({
  name,
  title,
  className,
}: {
  name: string;
  title: string;
  className?: string;
}) {
  return (
    <PreviewStage
      src={getThemePreviewUrl(name)}
      title={title}
      mode={use(ChosenModeContext)}
      tabIndex={-1}
      className={className}
    />
  );
}
