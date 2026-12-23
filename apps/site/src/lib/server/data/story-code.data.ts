import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/* Written by scripts/build-story-code.mjs before every dev, build and typecheck run. */
const PATH = join(process.cwd(), "src/generated/story-code.json");

let cache: Record<string, Record<string, string>> | null = null;

function read(): Record<string, Record<string, string>> {
  if (cache) return cache;
  const parsed: unknown = existsSync(PATH)
    ? JSON.parse(readFileSync(PATH, "utf8"))
    : {};
  const result: Record<string, Record<string, string>> = {};
  if (typeof parsed === "object" && parsed !== null) {
    for (const [key, stories] of Object.entries(parsed)) {
      if (typeof stories !== "object" || stories === null) continue;
      result[key] = Object.fromEntries(
        Object.entries(stories).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string",
        ),
      );
    }
  }
  cache = result;
  return result;
}

/** A story's code, as a reader would write it, or null when the build didn't write it. */
export function getStoryCode(
  tier: string,
  name: string,
  story: string,
): string | null {
  return read()[`${tier}/${name}`]?.[story] ?? null;
}
