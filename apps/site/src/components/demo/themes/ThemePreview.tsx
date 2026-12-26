import { listThemes, readTheme } from "@/lib/server";
import { scopeTheme } from "@/lib/utils";
import { ThemeFrame } from "./ThemeFrame";

/** Indigo House in one of Adire UI's themes. The theme is in the page's own HTML, after the
    default theme's stylesheet, so the first paint already wears it. */
export function ThemePreview({ name }: { name: string }) {
  return (
    <>
      <style>{scopeTheme(readTheme(name), ":root")}</style>
      <ThemeFrame />
    </>
  );
}

export function listThemePreviewNames(): string[] {
  return listThemes().map((theme) => theme.name);
}
