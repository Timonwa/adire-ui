// Writes r/storybook.json: how many stories the library's Storybook tests check, how many of them
// test behavior, and each component's Storybook page, so the website can state the counts and
// link to Storybook without reading a single story.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

let stories = 0;
let playTests = 0;
const pages = {};
for (const tier of ["base", "components"]) {
  for (const file of readdirSync(join(ROOT, "src", tier)).sort()) {
    /* The Firebase twins are a second registry, not part of the library the site describes. */
    if (!file.endsWith(".stories.tsx") || file.includes("-firebase")) continue;
    const source = readFileSync(join(ROOT, "src", tier, file), "utf8");
    stories += source.match(/^export const \w+\s*:\s*Story\b/gm)?.length ?? 0;
    playTests += source.match(/^\s+play: /gm)?.length ?? 0;
    const title = source.match(/^\s*title:\s*"([^"]+)"/m)?.[1];
    /* Storybook's docs id: "Base/Forms/Button" becomes "base-forms-button". */
    if (title)
      pages[`${tier}/${file.slice(0, -".stories.tsx".length)}`] = title
        .toLowerCase()
        .replace(/\//g, "-")
        .replace(/\s+/g, "-");
  }
}

writeFileSync(
  join(ROOT, "r", "storybook.json"),
  `${JSON.stringify({ stories, playTests, pages }, null, 2)}\n`,
);
console.info(
  `storybook index: ${stories} stories, ${playTests} with play tests, ${Object.keys(pages).length} pages`,
);
