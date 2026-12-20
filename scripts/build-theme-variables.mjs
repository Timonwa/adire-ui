// Writes the variables every theme must declare, for the opt-in theme checks. Generated
// from the shipped themes, so an app's copy of the check knows the contract without the
// Adire repository beside it.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const THEMES = fileURLToPath(
	new URL("../registry/styles/themes", import.meta.url),
);
const OUT = fileURLToPath(
	new URL("../registry/scripts/theme-variables.json", import.meta.url),
);

const declared = new Set();
for (const file of readdirSync(THEMES)
	.filter((f) => f.endsWith(".css"))
	.sort()) {
	const css = readFileSync(join(THEMES, file), "utf8").replace(
		/\/\*[\s\S]*?\*\//g,
		"",
	);
	for (const [, name] of css.matchAll(/(--[a-z0-9-]+)\s*:/g))
		declared.add(name);
}

writeFileSync(OUT, `${JSON.stringify([...declared].sort(), null, "\t")}\n`);
