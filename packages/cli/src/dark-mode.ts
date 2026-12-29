import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Framework } from "./detect.js";
import type { FileChange } from "./install.js";
import { ASTRO_HOSTS, addToFrontmatter } from "./setup.js";

export const MODE_SCRIPT_FILE = "adire-ui-mode.js";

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

/**
 * Whether the app loads the mode script as a file rather than ThemeModeScript: an app rendered only in
 * the browser, or a setup init doesn't recognize, since React runs no inline script it renders in the
 * browser and a file in <head> works however the page renders.
 */
export const usesModeScriptFile = (framework: Framework) =>
  framework === "vite" || framework === "unknown";

const read = (path: string) =>
  existsSync(path) ? readFileSync(path, "utf8") : null;

/**
 * Puts the mode script where it runs before the first paint: ThemeModeScript in the root
 * layout's <head> for a server-rendered app, a script file loaded from index.html for a
 * client-only one or a setup init doesn't recognize. Edits only what it recognizes; anything
 * else becomes a manual step.
 */
export function planDarkMode(
  appDir: string,
  framework: Framework,
  themeScriptImport: string,
  modeScript: string | null,
  readFile: (path: string) => string | null = read,
): DarkModePlan {
  if (usesModeScriptFile(framework)) {
    const htmlPath = join(appDir, "index.html");
    const html = readFile(htmlPath);
    const tag = `<script src="/${MODE_SCRIPT_FILE}"></script>`;
    const edited =
      html === null ? null : addToHead(html, tag, MODE_SCRIPT_FILE);
    const scriptPath = join(appDir, "public", MODE_SCRIPT_FILE);
    const writes: FileChange[] = [];
    /* The file is written even when the page can't be edited, so the manual step only has to load it. */
    if (modeScript !== null && readFile(scriptPath) !== modeScript) {
      writes.push({
        path: scriptPath,
        content: modeScript,
        before: readFile(scriptPath),
      });
    }
    if (edited === null || html === null) {
      return {
        writes,
        manual: `Load the mode script first thing in your page's <head>, before your app's own scripts: ${tag}`,
      };
    }
    if (edited !== html)
      writes.push({ path: htmlPath, content: edited, before: html });
    return { writes, manual: null };
  }

  if (framework === "astro")
    return planAstroDarkMode(appDir, themeScriptImport, readFile);

  const manual = `Render <ThemeModeScript /> (from "${themeScriptImport}") inside <head> in your root layout, so dark mode is set before the page paints.`;
  const layout = (ROOT_LAYOUTS[framework] ?? [])
    .map((path) => join(appDir, path))
    .find((path) => readFile(path) !== null);
  if (!layout) return { writes: [], manual };
  const source = readFile(layout) ?? "";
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
 * Imports ThemeModeScript and renders it first in <head> — adding a <head> when the layout
 * has none — and marks <html> with suppressHydrationWarning, since the script sets an
 * attribute before React hydrates. Null when the layout has no <html> to work from.
 */
export function addThemeScript(
  source: string,
  importPath: string,
): string | null {
  if (/<ThemeModeScript\b/.test(source)) return source;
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
    result = `${result.slice(0, end)}\n${inner}<ThemeModeScript />${result.slice(end)}`;
  } else {
    const end = htmlEnd + offset + 1;
    const child = indent + step;
    result = `${result.slice(0, end)}\n${child}<head>\n${child}${step}<ThemeModeScript />\n${child}</head>${result.slice(end)}`;
  }

  const importLine = `import { ThemeModeScript } from "${importPath}";`;
  const imports = [
    ...result.matchAll(/^import\s[\s\S]*?["'][^"']+["'];?[ \t]*$/gm),
  ];
  const last = imports.at(-1);
  if (!last) return `${importLine}\n${result}`;
  const after = last.index + last[0].length;
  return `${result.slice(0, after)}\n${importLine}${result.slice(after)}`;
}

/* In Astro, ThemeModeScript renders on the server like any React component without a client directive. */
function planAstroDarkMode(
  appDir: string,
  themeScriptImport: string,
  readFile: (path: string) => string | null,
): DarkModePlan {
  const host = ASTRO_HOSTS.map((path) => join(appDir, path)).find(
    (path) => readFile(path) !== null,
  );
  const source = host ? readFile(host) : null;
  const withScript =
    source === null
      ? null
      : addToHead(source, "<ThemeModeScript />", "<ThemeModeScript");
  if (!host || source === null || withScript === null) {
    return {
      writes: [],
      manual: `Render <ThemeModeScript /> (from "${themeScriptImport}") inside <head> in the layout or page that holds it.`,
    };
  }
  const edited = addToFrontmatter(
    withScript,
    `import { ThemeModeScript } from "${themeScriptImport}";`,
  );
  return {
    writes:
      edited === source
        ? []
        : [{ path: host, content: edited, before: source }],
    manual: null,
  };
}
