import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import type { Framework } from "./detect.js";
import type { FileChange } from "./install.js";
import { addImport } from "./imports.js";
import {
  addToFrontmatter,
  findAstroHosts,
  findNextLayouts,
  findSource,
} from "./setup.js";

export const MODE_SCRIPT_FILE = "adire-ui-mode.js";

export interface DarkModePlan {
  writes: FileChange[];
  /** What the user still has to do by hand, where a layout isn't one init can edit safely. */
  manual: string[];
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

/** Every page or layout the mode script goes in: each one that renders its own <html>. Empty when there's none init knows. */
export function findModeHosts(
  appDir: string,
  framework: Framework,
  readFile: (path: string) => string | null = read,
): string[] {
  if (usesModeScriptFile(framework)) {
    const page = join(appDir, "index.html");
    return readFile(page) === null ? [] : [page];
  }
  if (framework === "astro") return findAstroHosts(appDir, readFile);
  const names: Partial<Record<Framework, string[]>> = {
    next: ["src/app/layout", "app/layout"],
    "react-router": ["app/root"],
    "tanstack-start": ["src/routes/__root", "app/routes/__root"],
  };
  const layout = findSource(appDir, names[framework] ?? [], readFile);
  const hosts = layout ? [layout] : [];
  if (framework !== "next") return hosts;
  const document = findSource(
    appDir,
    ["src/pages/_document", "pages/_document"],
    readFile,
  );
  const layouts = findNextLayouts(appDir, readFile);
  return [
    ...(layouts.length > 0 ? layouts : hosts),
    ...(document ? [document] : []),
  ];
}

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
  readFile: (path: string) => string | null = read,
): DarkModePlan {
  if (usesModeScriptFile(framework)) {
    const [htmlPath] = findModeHosts(appDir, framework, readFile);
    const html = htmlPath ? readFile(htmlPath) : null;
    const tag = `<script src="/${MODE_SCRIPT_FILE}"></script>`;
    const edited =
      html === null ? null : addToHead(html, tag, MODE_SCRIPT_FILE);
    if (!htmlPath || edited === null || html === null) {
      return {
        writes: [],
        manual: [
          `Load the mode script first thing in your page's <head>, before your app's own scripts: ${tag}`,
        ],
      };
    }
    return {
      writes:
        edited === html
          ? []
          : [{ path: htmlPath, content: edited, before: html }],
      manual: [],
    };
  }

  const component = `<ThemeModeScript /> (from "${themeScriptImport}")`;
  const reason = "so dark mode is set before the page paints.";
  const hosts = findModeHosts(appDir, framework, readFile);
  const show = (path: string) => relative(appDir, path).split(sep).join("/");
  const steps: string[] = [];
  const writes = hosts.flatMap((path) => {
    const source = readFile(path) ?? "";
    const edited =
      framework === "astro"
        ? addAstroThemeScript(source, themeScriptImport)
        : addThemeScript(source, themeScriptImport);
    if (edited === null)
      steps.push(
        `Render ${component} inside <head>, in the file that renders <html> for ${show(path)}, ${reason}`,
      );
    return edited === null || edited === source
      ? []
      : [{ path, content: edited, before: source }];
  });
  /* The Pages Router renders its own <html>, beside any App Router layout. */
  const page =
    framework === "next"
      ? findSource(
          appDir,
          ["src/pages/_app", "pages/_app", "src/pages/index", "pages/index"],
          readFile,
        )
      : null;
  const hasDocument = hosts.some((path) => /[\\/]_document\.\w+$/.test(path));
  if (page && !hasDocument)
    steps.push(
      `Create ${show(join(dirname(page), "_document.tsx"))} and render ${component} inside its <Head>, ${reason}`,
    );
  else if (hosts.length === 0)
    steps.push(
      `Render ${component} inside <head> in your ${framework === "astro" ? "layout" : "root layout"}, ${reason}`,
    );
  return { writes, manual: steps };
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
 * attribute before React hydrates. Next.js's _document writes the two as <Html> and <Head>.
 * Null when the layout has no <html> to work from.
 */
export function addThemeScript(
  source: string,
  importPath: string,
): string | null {
  if (/<ThemeModeScript\b/.test(source)) return source;
  const html = /<html\b/i.exec(source);
  if (!html) return null;
  const htmlStart = html.index;
  const htmlEnd = findTagEnd(source, htmlStart);
  if (htmlEnd === -1) return null;
  const headTag = html[0] === "<Html" ? "Head" : "head";

  let result = source;
  const openTag = source.slice(htmlStart, htmlEnd);
  let offset = 0;
  if (!openTag.includes("suppressHydrationWarning")) {
    /* On its own line when the tag puts each attribute on one. */
    const attrIndent = openTag.match(/^<html[ \t]*\r?\n([ \t]+)/i)?.[1];
    const insert = attrIndent
      ? `\n${attrIndent}suppressHydrationWarning`
      : " suppressHydrationWarning";
    result = `${result.slice(0, htmlStart + 5)}${insert}${result.slice(htmlStart + 5)}`;
    offset = insert.length;
  }
  const lineStart = result.lastIndexOf("\n", htmlStart) + 1;
  const indent = result.slice(lineStart, htmlStart).match(/^[ \t]*/)?.[0] ?? "";
  const step = indent.includes("\t") ? "\t" : "  ";
  const child = indent + step;
  const script = `<${headTag}>\n${child}${step}<ThemeModeScript />\n${child}</${headTag}>`;

  const head = new RegExp(`<${headTag}(\\s[^>]*?)?(/?)>`).exec(result);
  if (head) {
    const end = head.index + head[0].length;
    if (head[2]) {
      const open = head[0].replace(/\s*\/>$/, ">");
      result = `${result.slice(0, head.index)}${script.replace(`<${headTag}>`, open)}${result.slice(end)}`;
    } else {
      const inner =
        result.slice(end).match(/^\r?\n([ \t]*)/)?.[1] ?? child + step;
      result = `${result.slice(0, end)}\n${inner}<ThemeModeScript />${result.slice(end)}`;
    }
  } else {
    const end = htmlEnd + offset + 1;
    result = `${result.slice(0, end)}\n${child}${script}${result.slice(end)}`;
  }

  return addImport(result, `import { ThemeModeScript } from "${importPath}";`);
}

/* In Astro, ThemeModeScript renders on the server like any React component without a client directive. */
function addAstroThemeScript(
  source: string,
  importPath: string,
): string | null {
  const edited = addToHead(source, "<ThemeModeScript />", "<ThemeModeScript");
  return (
    edited &&
    addToFrontmatter(edited, `import { ThemeModeScript } from "${importPath}";`)
  );
}
