const IMPORT = /^import\s[\s\S]*?["']([^"']+)["'];?[ \t]*$/gm;

/** Rewrites an import line in the quotes and semicolons the file's own imports use. */
export function matchImportStyle(source: string, line: string): string {
  const first = [...source.matchAll(IMPORT)][0]?.[0].trimEnd();
  if (!first) return line;
  const quoted = /'[^']+';?$/.test(first) ? line.replaceAll('"', "'") : line;
  return first.endsWith(";") ? quoted : quoted.replace(/;$/, "");
}

/**
 * Adds an import in the file's own style: a package or alias before the first relative import,
 * a relative one after the last. At the top when the file has none.
 */
export function addImport(source: string, line: string): string {
  const imports = [...source.matchAll(IMPORT)];
  const styled = matchImportStyle(source, line);
  const isRelative = /["']\.{1,2}\//.test(line);
  const firstRelative = isRelative
    ? -1
    : imports.findIndex(([, specifier]) => specifier?.startsWith("."));
  const next = imports[firstRelative];
  /* After the import before it, so a blank line between groups stays between them. */
  const previous = next ? imports[firstRelative - 1] : imports.at(-1);
  if (previous) {
    const end = previous.index + previous[0].length;
    return `${source.slice(0, end)}\n${styled}${source.slice(end)}`;
  }
  const at = next?.index ?? 0;
  return `${source.slice(0, at)}${styled}\n${source.slice(at)}`;
}
