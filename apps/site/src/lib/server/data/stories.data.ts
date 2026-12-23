import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { toStoryId } from "@/lib/utils";
import type { ComponentEntry } from "@/lib/types";
import { RELEASE_DIR } from "@/lib/server/data/release.data";

export interface StoryRef {
  /** The export name in the stories file, such as "VariantsAndTones". */
  exportName: string;
  /** Its kebab-case id, used in preview URLs, such as "variants-and-tones". */
  id: string;
}

/* The stories the release installs with each component, through its `<name>-story` item. */
function storiesPath(entry: ComponentEntry): string {
  return join(RELEASE_DIR, "ui", entry.tier, `${entry.name}.stories.tsx`);
}

/** The meta's title, which also names the component's page in Storybook. */
export function getStoryTitle(entry: ComponentEntry): string | null {
  const path = storiesPath(entry);
  if (!existsSync(path)) return null;
  return (
    readFileSync(path, "utf8").match(/^\s*title:\s*"([^"]+)"/m)?.[1] ?? null
  );
}

/** Every story the release's stories file exports, in file order; none when the release lacks it. */
export function listStories(entry: ComponentEntry): StoryRef[] {
  const path = storiesPath(entry);
  if (!existsSync(path)) return [];
  const source = readFileSync(path, "utf8");
  return [...source.matchAll(/^export const (\w+)\s*:\s*Story\b/gm)].flatMap(
    ([, name]) => (name ? [{ exportName: name, id: toStoryId(name) }] : []),
  );
}

/** The release's stories file, for counting what it tests. */
export function readStoriesSource(entry: ComponentEntry): string | null {
  const path = storiesPath(entry);
  return existsSync(path) ? readFileSync(path, "utf8") : null;
}
