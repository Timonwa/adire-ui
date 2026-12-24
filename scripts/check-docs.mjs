/* Lists the docs pages still to write before a release: components with no page, and
   pages still marked "Coming soon." Reports only and always exits 0, so a component can
   land without its docs; run it by hand with `pnpm check:docs`, never in CI. */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DOCS = "apps/site/content/docs";
const FOLDERS = ["base", "components", "utilities"];
const PLACEHOLDER = /^description:\s*"Coming soon\."\s*$/m;

const manifest = JSON.parse(
  readFileSync("packages/registry/registry.json", "utf8"),
);

/* A page belongs to a component that installs from src/base or src/components; shared
   internals and story items have none. */
const components = manifest.items.filter(
  (item) =>
    item.type === "registry:ui" &&
    !item.name.endsWith("-shared") &&
    item.files?.some(({ path }) => /^src\/(base|components)\//.test(path)),
);

const missing = components
  .map((item) => {
    const tier = item.files[0].path.split("/")[1];
    return `${tier}/${item.name}`;
  })
  .filter((page) => !existsSync(join(DOCS, `${page}.mdx`)));

/* The theme components document themselves under Theme modes, not in a tier folder. */
const documentedElsewhere = readdirSync(join(DOCS, "theme-modes")).map((file) =>
  file.replace(/\.mdx$/, ""),
);
const noPage = missing.filter(
  (page) => !documentedElsewhere.includes(page.split("/")[1]),
);

const unwritten = FOLDERS.flatMap((folder) =>
  readdirSync(join(DOCS, folder))
    .filter((file) => file.endsWith(".mdx") && file !== "index.mdx")
    .filter((file) =>
      PLACEHOLDER.test(readFileSync(join(DOCS, folder, file), "utf8")),
    )
    .map((file) => `${folder}/${file.replace(/\.mdx$/, "")}`),
);

console.log(`No page yet (${noPage.length}):`);
for (const page of noPage) console.log(`  ${page}`);
console.log(`\nPage still "Coming soon." (${unwritten.length}):`);
for (const page of unwritten) console.log(`  ${page}`);
