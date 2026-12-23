import { listReleaseThemes } from "@/lib/server";
import { ThemeEntry } from "./ThemeEntry";
import { ThemePreviewModeScope } from "./ThemePreviewMode";

/** Every theme the latest release ships, one under another, under one switch for every preview's mode. */
export function ThemeList() {
  return (
    <div className="not-prose mt-8">
      <ThemePreviewModeScope>
        {listReleaseThemes().map((theme) => (
          <ThemeEntry key={theme.name} theme={theme} />
        ))}
      </ThemePreviewModeScope>
    </div>
  );
}
