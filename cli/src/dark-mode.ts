import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Framework } from "./detect.js";
import type { FileChange } from "./install.js";

export const MODE_SCRIPT_FILE = "adire-mode.js";

/* Each framework's root layout, as its starter creates it. */
const ROOT_LAYOUTS: Partial<Record<Framework, string[]>> = {
	next: [
		"src/app/layout.tsx",
		"app/layout.tsx",
		"src/app/layout.jsx",
		"app/layout.jsx",
	],
	"react-router": ["app/root.tsx", "app/root.jsx"],
	"tanstack-start": ["src/routes/__root.tsx", "app/routes/__root.tsx"],
};

export interface DarkModePlan {
	writes: FileChange[];
	/** What the user still has to do by hand, when the layout isn't one init can edit safely. */
	manual: string | null;
}

/** Whether the app renders in the browser only, so it loads the script file rather than ThemeScript. */
export const isClientOnly = (framework: Framework) => framework === "vite";

const read = (path: string) =>
	existsSync(path) ? readFileSync(path, "utf8") : null;

/**
 * Puts the mode script where it runs before the first paint: ThemeScript in the root
 * layout's <head> for a server-rendered app, a script file loaded from index.html for a
 * client-only one. Edits only what it recognises; anything else becomes a manual step.
 */
export function planDarkMode(
	appDir: string,
	framework: Framework,
	themeScriptImport: string,
	modeScript: string | null,
): DarkModePlan {
	if (isClientOnly(framework)) {
		const htmlPath = join(appDir, "index.html");
		const html = read(htmlPath);
		const tag = `<script src="/${MODE_SCRIPT_FILE}"></script>`;
		const edited =
			html === null ? null : addToHead(html, tag, MODE_SCRIPT_FILE);
		if (edited === null || modeScript === null) {
			return {
				writes: [],
				manual: `Load the mode script first thing in index.html's <head>: ${tag}`,
			};
		}
		const scriptPath = join(appDir, "public", MODE_SCRIPT_FILE);
		const writes: FileChange[] = [];
		if (read(scriptPath) !== modeScript) {
			writes.push({
				path: scriptPath,
				content: modeScript,
				before: read(scriptPath),
			});
		}
		if (edited !== html)
			writes.push({ path: htmlPath, content: edited, before: html });
		return { writes, manual: null };
	}

	const manual = `Render <ThemeScript /> (from "${themeScriptImport}") inside <head> in your root layout, so dark mode is set before the page paints.`;
	const layout = (ROOT_LAYOUTS[framework] ?? [])
		.map((path) => join(appDir, path))
		.find(existsSync);
	if (!layout) return { writes: [], manual };
	const source = readFileSync(layout, "utf8");
	const edited = addThemeScript(source, themeScriptImport);
	if (edited === null) return { writes: [], manual };
	return {
		writes:
			edited === source
				? []
				: [{ path: layout, content: edited, before: source }],
		manual: null,
	};
}

/** Adds a line right after <head>, indented like the line after it; null without a <head>. */
export function addToHead(
	html: string,
	line: string,
	marker: string,
): string | null {
	if (html.includes(marker)) return html;
	const head = /<head(\s[^>]*)?>/i.exec(html);
	if (!head) return null;
	const end = head.index + head[0].length;
	const indent = html.slice(end).match(/^\r?\n([ \t]*)/)?.[1] ?? "";
	return `${html.slice(0, end)}\n${indent}${line}${html.slice(end)}`;
}

/* The end of a JSX opening tag, skipping `>` inside {expressions} and strings. */
function findTagEnd(source: string, start: number): number {
	let depth = 0;
	let quote: string | null = null;
	for (let index = start; index < source.length; index++) {
		const char = source[index];
		if (quote) {
			if (char === quote && source[index - 1] !== "\\") quote = null;
		} else if (char === '"' || char === "'" || char === "`") {
			quote = char;
		} else if (char === "{") {
			depth++;
		} else if (char === "}") {
			depth--;
		} else if (char === ">" && depth === 0) {
			return index;
		}
	}
	return -1;
}

/**
 * Imports ThemeScript and renders it first in <head> — adding a <head> when the layout
 * has none — and marks <html> with suppressHydrationWarning, since the script sets an
 * attribute before React hydrates. Null when the layout has no <html> to work from.
 */
export function addThemeScript(
	source: string,
	importPath: string,
): string | null {
	if (/<ThemeScript\b/.test(source)) return source;
	const htmlStart = source.indexOf("<html");
	if (htmlStart === -1) return null;
	const htmlEnd = findTagEnd(source, htmlStart);
	if (htmlEnd === -1) return null;

	let result = source;
	const openTag = source.slice(htmlStart, htmlEnd);
	let offset = 0;
	if (!openTag.includes("suppressHydrationWarning")) {
		/* On its own line when the tag puts each attribute on one. */
		const attrIndent = openTag.match(/^<html[ \t]*\r?\n([ \t]+)/)?.[1];
		const insert = attrIndent
			? `\n${attrIndent}suppressHydrationWarning`
			: " suppressHydrationWarning";
		result = `${result.slice(0, htmlStart + 5)}${insert}${result.slice(htmlStart + 5)}`;
		offset = insert.length;
	}
	const lineStart = result.lastIndexOf("\n", htmlStart) + 1;
	const indent = result.slice(lineStart, htmlStart).match(/^[ \t]*/)?.[0] ?? "";
	const step = indent.includes("\t") ? "\t" : "  ";

	const head = /<head(\s[^>]*)?>/.exec(result);
	if (head) {
		const end = head.index + head[0].length;
		const inner =
			result.slice(end).match(/^\r?\n([ \t]*)/)?.[1] ?? indent + step + step;
		result = `${result.slice(0, end)}\n${inner}<ThemeScript />${result.slice(end)}`;
	} else {
		const end = htmlEnd + offset + 1;
		const child = indent + step;
		result = `${result.slice(0, end)}\n${child}<head>\n${child}${step}<ThemeScript />\n${child}</head>${result.slice(end)}`;
	}

	const importLine = `import { ThemeScript } from "${importPath}";`;
	const imports = [
		...result.matchAll(/^import\s[\s\S]*?["'][^"']+["'];?[ \t]*$/gm),
	];
	const last = imports.at(-1);
	if (!last) return `${importLine}\n${result}`;
	const after = last.index + last[0].length;
	return `${result.slice(0, after)}\n${importLine}${result.slice(after)}`;
}
