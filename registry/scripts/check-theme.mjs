// Checks a theme for the failure that does not announce itself: a variable left out.
// Every var() still parses and every class still compiles; the value resolves to
// nothing, so it reads as a component bug, in that one theme.
//
//   node scripts/adire/check-theme.mjs                     every theme in src/styles/themes
//   node scripts/adire/check-theme.mjs path/to/mine.css    one theme
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** Custom properties a file declares, ignoring any named inside a comment. */
function declared(css) {
	return new Set(
		[...strip(css).matchAll(/(--[a-z0-9-]+)\s*:/g)].map(([, name]) => name),
	);
}

/** Custom properties a file reads through var(). */
function referenced(css) {
	return new Set(
		[...strip(css).matchAll(/var\((--[a-z0-9-]+)/g)].map(([, name]) => name),
	);
}

/* Set by the app's font loader, not by a theme. */
const FROM_THE_APP = new Set([
	"--font-family",
	"--font-family-display",
	"--font-family-mono",
]);

/* The contract ships beside this file, so the check needs no Adire checkout. */
const required = JSON.parse(
	readFileSync(new URL("./theme-variables.json", import.meta.url), "utf8"),
);

function defaultTargets() {
	const dir = ["src/styles/themes", "styles/themes"].find((d) => existsSync(d));
	if (!dir) return [];
	return readdirSync(dir)
		.filter((file) => file.endsWith(".css"))
		.map((file) => join(dir, file))
		.sort();
}

const targets = process.argv.slice(2).length
	? process.argv.slice(2)
	: defaultTargets();
if (targets.length === 0) {
	console.error(
		"No theme found. Pass a path: node check-theme.mjs path/to/theme.css",
	);
	process.exit(1);
}

let failed = false;
for (const path of targets) {
	const css = readFileSync(path, "utf8");
	const has = declared(css);
	const name = path.split("/").pop();

	const missing = required.filter((variable) => !has.has(variable));
	const unresolved = [...referenced(css)].filter(
		(variable) => !has.has(variable) && !FROM_THE_APP.has(variable),
	);
	const blocks = ['[data-mode="dark"]', "@theme inline"].filter(
		(block) => !css.includes(block),
	);

	for (const variable of missing)
		console.error(`FAIL ${name}: ${variable} is not declared`);
	for (const variable of unresolved)
		console.error(`FAIL ${name}: reads ${variable}, which nothing declares`);
	for (const block of blocks) console.error(`FAIL ${name}: no ${block} block`);
	if (missing.length || unresolved.length || blocks.length) failed = true;
	else console.info(`${name}: complete`);
}

if (failed) {
	console.error(
		"\nA missing variable renders as nothing rather than as an error. Declare it, or " +
			"copy the line from theme-template.",
	);
	process.exit(1);
}
