import { dirname, relative, resolve, sep } from "node:path";

const TAILWIND_IMPORT = /^[ \t]*@import\s+["']tailwindcss["'][^;]*;[ \t]*$/m;

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A path written the way CSS imports it: forward slashes, and "./" for a sibling. */
export function toCssPath(fromFile: string, toFile: string): string {
  const path = relative(dirname(fromFile), toFile).split(sep).join("/");
  return path.startsWith(".") ? path : `./${path}`;
}

/**
 * Adds `@import "<path>";` on the line after Tailwind CSS's import, so Adire UI's styles load
 * before the app's own and the app's overrides win. Returns the stylesheet unchanged
 * when the import is already there; null when there is no Tailwind CSS import to follow.
 */
export function addImportAfterTailwind(
  css: string,
  path: string,
): string | null {
  const existing = new RegExp(
    `@import\\s+(?:url\\()?["']${escapeRegExp(path)}["']`,
  );
  if (existing.test(css.replace(/\/\*[\s\S]*?\*\//g, ""))) return css;
  const match = TAILWIND_IMPORT.exec(css);
  if (!match) return null;
  const end = match.index + match[0].length;
  return `${css.slice(0, end)}\n@import "${path}";${css.slice(end)}`;
}

/**
 * In a monorepo the app builds the shared package's stylesheet, and Tailwind CSS only scans
 * the app's own folder for class names, so the package's components need an @source.
 * Skipped when an existing @source already covers the folder.
 */
export function addSourceAfterImport(
  css: string,
  stylesheet: string,
  importPath: string,
  sourceDir: string,
): string {
  const sources = [...css.matchAll(/@source\s+["']([^"']+)["']/g)].map(
    (match) =>
      resolve(dirname(stylesheet), (match[1] ?? "").replace(/\/?\*\*.*$/, "")),
  );
  const target = resolve(sourceDir);
  if (sources.some((dir) => target === dir || target.startsWith(dir + sep)))
    return css;
  const line = `@import "${importPath}";`;
  const at = css.indexOf(line);
  if (at === -1) return css;
  const end = at + line.length;
  const source = toCssPath(stylesheet, target);
  return `${css.slice(0, end)}\n@source "${source}";${css.slice(end)}`;
}

/** Points index.css at the given theme; null when the file has no theme import to change. */
export function setActiveTheme(
  stylesCss: string,
  theme: string,
): string | null {
  const pattern = /(@import\s+["']\.\/themes\/)[a-z0-9-]+(\.css["'])/;
  if (!pattern.test(stylesCss)) return null;
  return stylesCss.replace(pattern, `$1${theme}$2`);
}
