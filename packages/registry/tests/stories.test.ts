import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GAPS, RADIUS_STEPS, SIZES, TONES } from "@/lib/utils/scales";

/* The story conventions, as checks. Each of these caught something real when it was a
   one-off script; here they keep it caught. */

const DIRS = ["src/base", "src/composites"];
const files = DIRS.flatMap((dir) =>
  readdirSync(dir)
    .filter((file) => file.endsWith(".stories.tsx"))
    .map((file) => join(dir, file)),
);
const read = (path: string) => readFileSync(path, "utf8");

/** The closed set of groups a component may be filed under, in either tier. */
const GROUPS = [
  "Disclosure",
  "Display",
  "Feedback",
  "Forms",
  "Navigation",
  "Overlay",
];

/* Each component item's own file, from both manifests. A support file (`"meta": { "support":
   true }`) or an item's second file is exercised through the components that use it. */
type ManifestItem = {
  type: string;
  files?: { path: string }[];
  meta?: { support?: boolean };
};
const componentFiles = ["registry.json", "firebase/registry.json"].flatMap(
  (manifest) =>
    (JSON.parse(read(manifest)) as { items: ManifestItem[] }).items.flatMap(
      (item) => {
        const path = item.files?.[0]?.path ?? "";
        const isComponent =
          item.type === "registry:ui" &&
          !item.meta?.support &&
          DIRS.some((dir) => path.startsWith(`${dir}/`));
        return isComponent ? [path] : [];
      },
    ),
);

it("finds a story file for every component", () => {
  const components = componentFiles.filter(
    /* theme-mode-script and theme-mode-provider render nothing of their own, so each has a
       unit test instead of a visual one. */
    (path) =>
      !path.endsWith("/theme-mode-script.tsx") &&
      !path.endsWith("/theme-mode-provider.tsx"),
  );
  expect(components.length).toBeGreaterThan(0);
  const missing = components.filter(
    (path) => !files.includes(path.replace(".tsx", ".stories.tsx")),
  );
  expect(missing).toEqual([]);
});

describe("every story file", () => {
  it("uses the house meta shape", () => {
    const wrong: string[] = [];
    for (const path of files) {
      const src = read(path);
      if (!src.includes("satisfies Meta<"))
        wrong.push(`${path}: no satisfies Meta`);
      if (!/\n  component:/.test(src)) wrong.push(`${path}: no component`);
      if (!src.includes("type Story = StoryObj<typeof meta>"))
        wrong.push(`${path}: Story not derived from meta`);
      if (!src.includes("export default meta"))
        wrong.push(`${path}: no default export`);
      if (!/\n  argTypes:/.test(src)) wrong.push(`${path}: no argTypes`);
    }
    expect(wrong).toEqual([]);
  });

  it("files every component under its tier and one of the six groups", () => {
    const wrong = files.filter((path) => {
      const title = read(path).match(/\n  title:\s*"([^"]+)"/)?.[1] ?? "";
      const parts = title.split("/");
      const tier = path.includes("/base/") ? "Base" : "Composites";
      return (
        parts.length !== 3 ||
        parts[0] !== tier ||
        !GROUPS.includes(parts[1] ?? "")
      );
    });
    expect(wrong).toEqual([]);
  });

  it("opens on Default", () => {
    const wrong = files.filter((path) => {
      const first = read(path).match(/export const (\w+): Story/)?.[1];
      return first !== "Default";
    });
    expect(wrong).toEqual([]);
  });

  it("describes every story", () => {
    /* The doc comment is the description autodocs shows a consumer. */
    const undocumented: string[] = [];
    for (const path of files) {
      const src = read(path);
      for (const match of src.matchAll(
        /(\/\*\*[\s\S]*?\*\/\s*)?export const (\w+): Story/g,
      )) {
        if (!match[1]) undocumented.push(`${path}: ${match[2]}`);
      }
    }
    expect(undocumented).toEqual([]);
  });
});

describe("stories read the vocabularies", () => {
  /* A hand-written ladder is a second copy of the scale: change scales.ts and the
	   story keeps showing the old steps. */
  const LADDERS: { name: string; members: string[] }[] = [
    { name: "SIZES", members: [...SIZES] },
    { name: "TONES", members: [...TONES] },
    { name: "RADIUS_STEPS", members: [...RADIUS_STEPS] },
    { name: "GAPS", members: [...GAPS] },
  ];

  it("writes no ladder out by hand", () => {
    const found: string[] = [];
    for (const path of files) {
      const src = read(path);
      for (const array of src.matchAll(/\[\s*((?:"[a-z0-9A-Z-]+",?\s*)+)\]/g)) {
        const members = (array[1] ?? "")
          .split(",")
          .map((entry) => entry.trim().replace(/"/g, ""))
          .filter(Boolean);
        if (members.length < 3) continue;
        for (const ladder of LADDERS) {
          /* Same members in the same order as a ladder means it is that ladder. */
          const indexes = members.map((member) =>
            ladder.members.indexOf(member),
          );
          if (indexes.some((index) => index < 0)) continue;
          if (
            indexes.every(
              (index, at) => at === 0 || index > (indexes[at - 1] ?? -1),
            )
          ) {
            found.push(
              `${path}: ${ladder.name} written out as [${members.join(",")}]`,
            );
          }
        }
      }
    }
    expect(found).toEqual([]);
  });
});

describe("the accessibility section", () => {
  /** A story that proves behavior with a play function while setting no prop. */
  function behaviorStories(src: string) {
    const divider = src.search(/\/\*\s*─{2,}/);
    const found: { name: string; below: boolean }[] = [];
    for (const match of src.matchAll(
      /export const (\w+): Story = \{([\s\S]*?)\n\};/g,
    )) {
      const [, name = "", body = ""] = match;
      if (name === "Default") continue;
      if (!/\n  play:/.test(body) || /\n  render:/.test(body)) continue;
      /* Args that are only spies do not make it a variation. */
      const args = body.match(/\n  args:\s*\{([\s\S]*?)\n?  \}/)?.[1] ?? "";
      const settings = [
        ...args.matchAll(/([a-zA-Z][\w-]*):\s*([^\n,]*)/g),
      ].filter(([, , value = ""]) => !/^fn\(\)/.test(value.trim()));
      if (settings.length) continue;
      found.push({ name, below: divider >= 0 && match.index > divider });
    }
    return found;
  }

  it("keeps behavior stories below the divider", () => {
    const above: string[] = [];
    for (const path of files) {
      for (const story of behaviorStories(read(path))) {
        if (!story.below) above.push(`${path}: ${story.name}`);
      }
    }
    expect(above).toEqual([]);
  });

  /* Every story already runs in the rtl pass; this story is where a component proves
     what mirrors, from element positions and keys, rather than only that it renders. */
  it("has a RightToLeft story below the divider", () => {
    const wrong: string[] = [];
    for (const path of files) {
      const src = read(path);
      const story = src.search(/export const RightToLeft: Story = \{/);
      const divider = src.search(/\/\*\s*─{2,}/);
      if (story === -1) wrong.push(`${path}: no RightToLeft story`);
      else if (divider === -1 || story < divider)
        wrong.push(`${path}: RightToLeft is above the divider`);
      else if (!/globals:\s*\{[^}]*dir:\s*"rtl"/.test(src.slice(story)))
        wrong.push(`${path}: RightToLeft doesn't set globals: { dir: "rtl" }`);
    }
    expect(wrong).toEqual([]);
  });
});
