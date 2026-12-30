/* Writes the parts of registry.json and firebase/registry.json that the source already
   says: each item's @adire-ui dependencies, read from its files' imports, and one
   `<name>-story` item per story file, placed after its component. Titles, descriptions
   and the files of every other item stay hand-written. Runs first in `pnpm build`. */

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import prettier from "prettier";

const MANIFESTS = [
  { file: "registry.json", namespace: "@adire-ui" },
  { file: "firebase/registry.json", namespace: "@adire-ui-firebase" },
];
const FIREBASE = "-firebase";
const IMPORT =
  /from "@\/(?:ui\/(?:base|composites|patterns|layouts)|lib\/utils)\/([a-z0-9-]+)"/g;
const isCode = (path) => /\.tsx?$/.test(path);
const isStory = (path) => path.endsWith(".stories.tsx");

const manifests = MANIFESTS.map((entry) => ({
  ...entry,
  data: JSON.parse(readFileSync(entry.file, "utf8")),
}));

/* An import names a file (`paging-firebase`); this finds the item that ships it. */
const itemByFile = new Map();
for (const { namespace, data } of manifests) {
  for (const item of data.items) {
    for (const { path } of item.files ?? []) {
      if (!isCode(path) || isStory(path)) continue;
      const name = basename(path).replace(/\.tsx?$/, "");
      if (!itemByFile.has(name))
        itemByFile.set(name, `${namespace}/${item.name}`);
    }
  }
}

function dependenciesOf(item, namespace) {
  const self = `${namespace}/${item.name}`;
  const found = new Set();
  for (const { path } of item.files ?? []) {
    if (!isCode(path)) continue;
    for (const [, name] of readFileSync(path, "utf8").matchAll(IMPORT)) {
      const id = itemByFile.get(name);
      if (id && id !== self) found.add(id);
    }
  }
  /* Anything outside Adire UI's namespaces is a choice no import can show, so it stays. */
  const other = (item.registryDependencies ?? []).filter(
    (dependency) => !/^@adire-ui(-firebase)?\//.test(dependency),
  );
  return [...found, ...other].sort();
}

function storyFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return storyFiles(path);
    return isStory(path) ? [path] : [];
  });
}

/* The export a story documents, from the last part of its meta title ("…/DataTable"). */
function exportNameOf(path) {
  const title = readFileSync(path, "utf8").match(
    /title:\s*"((?:Base|Composites)\/[^"]+)"/,
  )?.[1];
  if (!title)
    throw new Error(`${path} has no meta title to name its story item.`);
  /* A twin's title adds " (Firebase)"; the story is still the component's own. */
  return title
    .split("/")
    .at(-1)
    .replace(/\s*\(.*\)$/, "");
}

const stories = storyFiles("src");

/* The npm packages a story imports that a React app doesn't already have: Storybook's. */
function storyPackages(path) {
  const packages = new Set();
  for (const [, from] of readFileSync(path, "utf8").matchAll(
    /from "([^".][^"]*)"/g,
  )) {
    const name = from.match(/^(@[^/]+\/[^/]+|[^/@]+)/)?.[0];
    if (name && !["react", "react-dom"].includes(name)) packages.add(name);
  }
  return [...packages].sort();
}

/* Every field is written here, so a story item is never edited by hand. */
function storyItemFor(component, path, namespace) {
  const item = {
    name: `${component.name}-story`,
    type: "registry:item",
    title: `${component.title} — Storybook story`,
    description: `Optional: the ${exportNameOf(path)} story with interaction tests, for projects that run Storybook.`,
    files: [{ path, type: "registry:file" }],
  };
  /* Key order as the hand-written items had it, so the file reads the same. */
  return {
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    devDependencies: storyPackages(path),
    registryDependencies: dependenciesOf(item, namespace),
    files: item.files,
  };
}

for (const manifest of manifests) {
  const isFirebase = manifest.namespace === "@adire-ui-firebase";
  const storyOf = (component) =>
    stories.find(
      (path) =>
        basename(path, ".stories.tsx") ===
        (isFirebase ? `${component.name}${FIREBASE}` : component.name),
    );
  const isStoryItem = (item) =>
    item.type === "registry:item" && item.name.endsWith("-story");
  const components = manifest.data.items.filter((item) => !isStoryItem(item));
  const byName = new Map(components.map((item) => [item.name, item]));
  const listed = new Set(
    manifest.data.items.filter(isStoryItem).map((item) => item.name),
  );

  /* Each item keeps its place: a story item is rewritten where it stands, and a new one
     goes right after its component. */
  const items = [];
  for (const item of manifest.data.items) {
    if (isStoryItem(item)) {
      const component = byName.get(item.name.replace(/-story$/, ""));
      const path = component && storyOf(component);
      if (path) items.push(storyItemFor(component, path, manifest.namespace));
      continue;
    }
    if ((item.files ?? []).some(({ path }) => isCode(path))) {
      const dependencies = dependenciesOf(item, manifest.namespace);
      /* An empty list stays where the manifest wrote one; none is added where it didn't. */
      if (dependencies.length > 0 || "registryDependencies" in item)
        item.registryDependencies = dependencies;
    }
    items.push(item);
    const path = storyOf(item);
    if (path && !listed.has(`${item.name}-story`))
      items.push(storyItemFor(item, path, manifest.namespace));
  }
  manifest.data.items = items;
  const text = await prettier.format(JSON.stringify(manifest.data, null, 2), {
    parser: "json",
    filepath: manifest.file,
  });
  writeFileSync(manifest.file, text);
}
