// Writes the variables every theme must declare, for `adire-ui theme check`: all of them,
// and those the dark block sets again. Generated from the shipped themes and installed with
// the styles, so an app's check always matches the version of the styles it has.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const THEMES = fileURLToPath(new URL("../src/css/themes", import.meta.url));
const OUT = fileURLToPath(
  new URL("../src/css/theme-variables.json", import.meta.url),
);

const light = new Set();
const dark = new Set();

const collect = (css, into) => {
  for (const [, name] of css.matchAll(/(--[a-z0-9-]+)\s*:/g)) into.add(name);
};
for (const file of readdirSync(THEMES)
  .filter((f) => f.endsWith(".css"))
  .sort()) {
  const css = readFileSync(join(THEMES, file), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );
  collect(css, light);
  const block = /^\[data-mode="dark"\] \{([^}]*)\}/m.exec(css);
  if (!block) throw new Error(`${file} has no [data-mode="dark"] block.`);
  collect(block[1], dark);
}

writeFileSync(
  OUT,
  `${JSON.stringify({ light: [...light].sort(), dark: [...dark].sort() }, null, 2)}\n`,
);
