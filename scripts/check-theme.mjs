// Checks a theme file for the failure that does not announce itself: a token left
// out. Every var() still parses, every class still compiles, and the value simply
// resolves to nothing — so it reads as a component bug, in one theme only.
//
//   node scripts/check-theme.mjs                      the shipped themes
//   node scripts/check-theme.mjs path/to/mine.css     your own
//
// The reference surface is whichever shipped theme is found first: they are held
// identical to each other by tests/themes.test.ts, so any of them will do.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const SHIPPED = "registry/styles/themes";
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

/* Set by the consuming app's font loader, not by a theme. */
const FROM_THE_APP = new Set([
	"--font-family",
	"--font-family-display",
	"--font-family-mono",
]);

const shipped = readdirSync(SHIPPED)
	.filter((f) => f.endsWith(".css"))
	.map((f) => join(SHIPPED, f))
	.sort();

/* The union, not one theme's set: sorted() is still an arbitrary pick, and a check
   that compares a file against itself passes everything. */
const reference = new Set(
	shipped.flatMap((path) => [...declared(readFileSync(path, "utf8"))]),
);

/* The template is checked with them: it is the file people copy, so a token it lacks
   becomes a hole in every theme built on it. */
const targets = process.argv.slice(2).length
	? process.argv.slice(2)
	: [...shipped, "registry/styles/template.css"];

let failed = false;
for (const path of targets) {
	const css = readFileSync(path, "utf8");
	const has = declared(css);
	const name = path.split("/").pop();

	const missing = [...reference].filter((token) => !has.has(token));
	const unresolved = [...referenced(css)].filter(
		(token) => !has.has(token) && !FROM_THE_APP.has(token),
	);
	const blocks = ['[data-mode="dark"]', "@theme inline"].filter(
		(block) => !css.includes(block),
	);

	for (const token of missing) {
		console.error(`FAIL ${name}: ${token} is not declared`);
	}
	for (const token of unresolved) {
		console.error(`FAIL ${name}: reads ${token}, which nothing declares`);
	}
	for (const block of blocks) {
		console.error(`FAIL ${name}: no ${block} block`);
	}
	if (missing.length || unresolved.length || blocks.length) failed = true;
	else console.info(`${name}: complete`);
}

if (failed) {
	console.error(
		"\nA missing token renders as nothing rather than as an error. Declare it, or " +
			"copy the line from a shipped theme.",
	);
	process.exit(1);
}
