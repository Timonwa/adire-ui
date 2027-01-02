import "server-only";
import storybook from "../../../../../../packages/registry/r/storybook.json";
import type { ComponentEntry } from "@/lib/types";

/** The component's page in Storybook, from the registry's build; null when it has no stories. */
export function getStorybookPath(entry: ComponentEntry): string | null {
  const pages: Record<string, string> = storybook.pages;
  /* Keyed by file, so a Firebase twin (data-table-firebase) never borrows its regular file's page. */
  const file =
    entry.path
      .split("/")
      .at(-1)
      ?.replace(/\.tsx$/, "") ?? "";
  return pages[`${entry.tier}/${file}`] ?? null;
}
