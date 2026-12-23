// Writes src/generated/story-code.json: the code for each story a component page shows, as a
// reader would write it, from the latest release that scripts/fetch-release.mjs installed. It
// runs the stories in Node because the browser bundle minifies the component names the code is
// written with.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const RELEASE = join(SITE, "src/generated/release");
const WORK = join(SITE, ".story-code");
const OUT = join(SITE, "src/generated/story-code.json");

const manifest = JSON.parse(
  readFileSync(join(RELEASE, "manifest.json"), "utf8"),
);

/* Every story a stories file exports, in file order. */
function listStories(source) {
  return [...source.matchAll(/^export const (\w+)\s*:\s*Story\b/gm)].map(
    (match) => match[1],
  );
}

/* Every story of every component in the release, so any page can show any one of them. */
const targets = manifest.items
  .filter(
    (item) => item.type === "registry:ui" && !item.name.endsWith("-shared"),
  )
  .flatMap((item) => {
    const path = item.files[0]?.path ?? "";
    const tier = path.startsWith("src/base/")
      ? "base"
      : path.startsWith("src/components/")
        ? "components"
        : null;
    if (!tier) return [];
    /* The stories the release installs with `adire add <name>-story`. */
    const stories = join(RELEASE, "ui", tier, `${item.name}.stories.tsx`);
    if (!existsSync(stories)) return [];
    return [
      {
        key: `${tier}/${item.name}`,
        stories,
        names: listStories(readFileSync(stories, "utf8")),
      },
    ];
  });

mkdirSync(WORK, { recursive: true });
const entry = join(WORK, "entry.tsx");
writeFileSync(
  entry,
  [
    ...targets.map(
      (target, index) =>
        `import * as m${index} from ${JSON.stringify(target.stories)};`,
    ),
    `export { renderStoryCode } from ${JSON.stringify(join(SITE, "src/lib/utils/story/render-code.utils.tsx"))};`,
    `export const modules = { ${targets.map((target, index) => `${JSON.stringify(target.key)}: m${index}`).join(", ")} };`,
  ].join("\n"),
);

function resolveSource(base) {
  const found = [".tsx", ".ts"]
    .map((extension) => base + extension)
    .find(existsSync);
  if (!found) throw new Error(`Can't find ${base}.tsx or .ts`);
  return found;
}

const bundle = join(WORK, "bundle.mjs");
await build({
  entryPoints: [entry],
  outfile: bundle,
  bundle: true,
  platform: "node",
  format: "esm",
  jsx: "automatic",
  keepNames: true,
  logLevel: "error",
  loader: { ".css": "empty" },
  plugins: [
    {
      name: "adire-paths",
      setup(builder) {
        /* The release's alias, as the site's tsconfig maps it. */
        builder.onResolve({ filter: /^@adire\/release\// }, (args) => ({
          path: resolveSource(
            join(RELEASE, args.path.slice("@adire/release/".length)),
          ),
        }));
        /* The site's own alias, @/* to src/*, as its tsconfig sets it. */
        builder.onResolve({ filter: /^@\// }, (args) => ({
          path: resolveSource(join(SITE, "src", args.path.slice("@/".length))),
        }));
        /* A component's own stylesheet means nothing to a render that only reads the elements. */
        builder.onResolve({ filter: /\.css$/ }, (args) => ({
          path: args.path,
          namespace: "empty-css",
        }));
        builder.onLoad({ filter: /.*/, namespace: "empty-css" }, () => ({
          contents: "",
          loader: "js",
        }));
        builder.onResolve({ filter: /^storybook\/test$/ }, () => ({
          path: join(SITE, "src/lib/utils/story/storybook-test.utils.ts"),
        }));
        /* Packages stay external and load from node_modules; a Windows drive path is a file, not a package. */
        builder.onResolve({ filter: /^[^./]/ }, (args) =>
          /^[a-zA-Z]:[\\/]/.test(args.path)
            ? undefined
            : { path: args.path, external: true },
        );
      },
    },
  ],
});

const { modules, renderStoryCode } = await import(pathToFileURL(bundle).href);
const code = {};
/* A story that can't render outside Storybook (a play-only test) is left out; a page that
   shows it fails at build with "No code for …". */
const skipped = [];
for (const target of targets) {
  code[target.key] = {};
  for (const story of target.names) {
    if (!(story in modules[target.key])) continue;
    try {
      code[target.key][story] = renderStoryCode(modules[target.key], story);
    } catch (error) {
      skipped.push(
        `${target.key}/${story}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}

mkdirSync(join(SITE, "src/generated"), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(code, null, 2)}\n`);
console.log(
  `Story code written for ${targets.length} components${skipped.length ? `; ${skipped.length} stories left out` : ""}.`,
);
