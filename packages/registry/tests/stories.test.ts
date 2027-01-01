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

interface StoryCheck {
  name: string;
  isTagged: boolean;
  hasPlay: boolean;
}

function readStories(src: string): StoryCheck[] {
  return [
    /* An empty story closes on its own line, so it can't swallow the one after it. */
    ...src.matchAll(/export const (\w+): Story = \{(?:\};|([\s\S]*?)\n\};)/g),
  ].map(([, name = "", body = ""]) => {
    return {
      name,
      isTagged: /\n  tags: \["behavior", "!autodocs"\]/.test(body),
      hasPlay: /\n  play\b/.test(body),
    };
  });
}

function findTagMistakes(src: string): string[] {
  return readStories(src).flatMap((story) => {
    if (story.hasPlay && !story.isTagged)
      return [`${story.name}: a story to look at holds a test`];
    if (story.isTagged && !story.hasPlay)
      return [`${story.name}: tagged behavior but has no play function`];
    return [];
  });
}

/* The stories that mean the same on every component, in the order they come. A story not
   named here is an option, a state or something it can do, in the place the skill gives. */
const STORY_ORDER = [
  ["Default"],
  ["Variants"],
  ["Tones"],
  ["Sizes"],
  ["Radii"],
  ["Preselected", "OpenAtFirst"],
  ["Required"],
  ["WithError", "WithDescriptionAndError"],
  ["Loading"],
  ["Busy"],
  ["ReadOnly"],
  ["Disabled"],
  ["CustomClasses"],
];

/* What a test's name starts with, in the order the tests come. */
const TEST_ORDER = [
  "Names",
  "Actions",
  "Keyboard",
  "Focus",
  "Announcements",
  "States",
  "Forms",
  "Layout",
  "RightToLeft",
];

function findOrderMistakes(src: string): string[] {
  const stories = readStories(src);
  const firstTest = stories.findIndex(({ isTagged }) => isTagged);
  const shown = stories.filter(({ isTagged }) => !isTagged);
  const mistakes =
    firstTest === -1
      ? []
      : stories
          .slice(firstTest)
          .filter(({ isTagged }) => !isTagged)
          .map(({ name }) => `${name}: comes after a test`);
  const first = src.match(/export const (\w+): Story/)?.[1];
  if (first !== "Default") mistakes.push(`${first}: comes before Default`);
  const customClasses = shown.findIndex(({ name }) => name === "CustomClasses");
  if (customClasses !== -1 && customClasses !== shown.length - 1)
    mistakes.push("CustomClasses: isn't the last story before the tests");
  let previous = { name: "", place: -1 };
  for (const { name } of shown) {
    const place = STORY_ORDER.findIndex((names) => names.includes(name));
    if (place === -1) continue;
    if (place < previous.place)
      mistakes.push(`${name}: comes after ${previous.name}`);
    previous = { name, place };
  }
  previous = { name: "", place: -1 };
  for (const { name } of stories.filter(({ isTagged }) => isTagged)) {
    const place = TEST_ORDER.findIndex((group) =>
      new RegExp(`^${group}(?![a-z])`).test(name),
    );
    if (place === -1) {
      mistakes.push(`${name}: doesn't start with a test group`);
      continue;
    }
    if (place < previous.place)
      mistakes.push(`${name}: comes after ${previous.name}`);
    previous = { name, place };
  }
  return mistakes;
}

describe("story order", () => {
  it("opens on Default, and is the same on every component", () => {
    const wrong = files.flatMap((path) =>
      findOrderMistakes(read(path)).map((mistake) => `${path}: ${mistake}`),
    );
    expect(wrong).toEqual([]);
  });
});

describe("behavior stories", () => {
  /* Storybook runs a play function in front of whoever opens the story, so in a story to
     look at it would click and type on its own. The tag keeps the tests out of the sidebar. */
  it("hold every test, so no story to look at moves by itself", () => {
    const foundations = "../../apps/storybook/.storybook";
    const pages = readdirSync(foundations)
      .filter((file) => file.endsWith(".stories.tsx"))
      .map((file) => join(foundations, file));
    const wrong = [...files, ...pages].flatMap((path) => {
      const src = read(path);
      const shared = /\n  play\b/.test(src.split("export default")[0] ?? "")
        ? ["the meta holds a test, which every story would run"]
        : [];
      return [...shared, ...findTagMistakes(src)].map(
        (mistake) => `${path}: ${mistake}`,
      );
    });
    expect(wrong).toEqual([]);
  });

  it("are caught without the tag, as a story to look at is with it", () => {
    const story = (body: string) =>
      `export const Sample: Story = {\n${body}\n};\n`;
    const tag = '  tags: ["behavior", "!autodocs"],\n';
    const play = "  play: async () => {},";
    expect(findTagMistakes(story(play))).toHaveLength(1);
    expect(findTagMistakes(story(tag + play))).toEqual([]);
    expect(
      findTagMistakes(story(`${tag}  args: { size: "lg" },`)),
    ).toHaveLength(1);
    expect(findTagMistakes(story('  args: { size: "lg" },'))).toEqual([]);
    expect(
      findTagMistakes(story(`  args: { size: "lg" },\n${play}`)),
    ).toHaveLength(1);
    /* After an empty story too. */
    expect(
      findTagMistakes(`export const Default: Story = {};\n\n${story(play)}`),
    ).toHaveLength(1);
  });

  it("run RightToLeft right to left", () => {
    const wrong = files.filter((path) => {
      const at = read(path).indexOf("export const RightToLeft");
      return (
        at !== -1 &&
        !/globals:\s*\{[^}]*dir:\s*"rtl"/.test(read(path).slice(at))
      );
    });
    expect(wrong).toEqual([]);
  });
});
