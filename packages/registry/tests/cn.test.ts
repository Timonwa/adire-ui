import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { cn } from "../src/lib/cn";

/* Every stylesheet a theme or the base CSS ships, where the theme keys are declared. */
function stylesheets(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return stylesheets(path);
    return path.endsWith(".css") ? [readFileSync(path, "utf8")] : [];
  });
}

const CSS = [
  ...stylesheets("src/css"),
  ...stylesheets("styles"),
  ...stylesheets("themes"),
].join("\n");

/* `--shadow-hue` is an input the shadows read, not a shadow of its own. */
const NOT_UTILITIES = new Set(["shadow-hue"]);

function themeKeys(namespace: string): string[] {
  const keys = new Set<string>();
  for (const match of CSS.matchAll(
    new RegExp(`--${namespace}-([a-z0-9-]+?)(--[a-z-]+)?:`, "g"),
  )) {
    const key = match[1];
    if (key && !match[2] && !NOT_UTILITIES.has(`${namespace}-${key}`))
      keys.add(key);
  }
  return [...keys];
}

const durations = [...CSS.matchAll(/@utility duration-([a-z]+)/g)].flatMap(
  (match) => (match[1] ? [match[1]] : []),
);

/* A default class from the same group comes first; a registered theme class replaces
   it, and an unregistered one would leave both. */
const GROUPS = [
  { prefix: "text", before: "text-sm", keys: themeKeys("text") },
  { prefix: "shadow", before: "shadow-sm", keys: themeKeys("shadow") },
  { prefix: "ease", before: "ease-in", keys: themeKeys("ease") },
  { prefix: "animate", before: "animate-spin", keys: themeKeys("animate") },
  { prefix: "duration", before: "duration-300", keys: durations },
];

describe("cn knows every theme key", () => {
  for (const { prefix, before, keys } of GROUPS) {
    it(`registers every ${prefix}-* key the theme declares`, () => {
      expect(keys.length).toBeGreaterThan(0);
      const missed = keys.filter(
        (key) =>
          key !== before.slice(prefix.length + 1) &&
          cn(before, `${prefix}-${key}`) !== `${prefix}-${key}`,
      );
      expect(missed).toEqual([]);
    });
  }

  it("keeps a field's size when a text color is added", () => {
    expect(cn("text-control", "text-danger-text")).toBe(
      "text-control text-danger-text",
    );
  });

  it("lets a later shadow color sit beside a theme shadow", () => {
    expect(cn("shadow-3", "shadow-black/10")).toBe("shadow-3 shadow-black/10");
  });

  it("keeps leading after a font size, as Tailwind CSS v4 does", () => {
    expect(cn("leading-tight", "text-lg")).toBe("leading-tight text-lg");
  });

  it("still drops the earlier of two plain classes", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });
});
