import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { toStoryId } from "@/lib/utils";
import type { ComponentEntry } from "@/lib/types";

/* The stories installed with each component by `adire add <name>-story`. */
const UI_DIR = join(process.cwd(), "src/ui");

export interface StoryRef {
  /** The export name in the stories file, such as "VariantsAndTones". */
  exportName: string;
  /** Its kebab-case id, used in preview URLs, such as "variants-and-tones". */
  id: string;
}

function storiesPath(entry: ComponentEntry): string {
  return join(UI_DIR, entry.tier, `${entry.name}.stories.tsx`);
}

/** The meta's title, which also names the component's page in Storybook. */
export function getStoryTitle(entry: ComponentEntry): string | null {
  const path = storiesPath(entry);
  if (!existsSync(path)) return null;
  return (
    readFileSync(path, "utf8").match(/^\s*title:\s*"([^"]+)"/m)?.[1] ?? null
  );
}

/** Every story a component's stories file exports, in file order. */
export function listStories(entry: ComponentEntry): StoryRef[] {
  const path = storiesPath(entry);
  if (!existsSync(path)) return [];
  const source = readFileSync(path, "utf8");
  return [...source.matchAll(/^export const (\w+)\s*:\s*Story\b/gm)].flatMap(
    ([, name]) => (name ? [{ exportName: name, id: toStoryId(name) }] : []),
  );
}
