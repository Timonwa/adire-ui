/** Edits to a JavaScript config object, made only where its shape leaves no doubt. */

/* Where a string, comment or regular expression starting at `index` ends; `index` when none does. */
function skipLiteral(source: string, index: number): number {
  const char = source[index];
  if (char === '"' || char === "'" || char === "`") {
    for (let end = index + 1; end < source.length; end++) {
      if (source[end] === "\\") end++;
      else if (source[end] === char) return end + 1;
    }
    return source.length;
  }
  if (char !== "/") return index;
  if (source[index + 1] === "/") {
    const end = source.indexOf("\n", index);
    return end === -1 ? source.length : end;
  }
  if (source[index + 1] === "*") {
    const end = source.indexOf("*/", index + 2);
    return end === -1 ? source.length : end + 2;
  }
  /* A slash after a value divides; after anything else it opens a regular expression. */
  const before = source.slice(0, index);
  if (/[\w$)\]]\s*$/.test(before) && !/\breturn\s*$/.test(before)) return index;
  let isClass = false;
  for (let end = index + 1; end < source.length; end++) {
    const inner = source[end];
    if (inner === "\\") end++;
    else if (inner === "\n") return index;
    else if (inner === "[") isClass = true;
    else if (inner === "]") isClass = false;
    else if (inner === "/" && !isClass) return end + 1;
  }
  return index;
}

/* The index of the bracket that closes the one at `open`, or -1; `visit` sees each character at the top level. */
function findClosing(
  source: string,
  open: number,
  visit?: (index: number) => void,
): number {
  let depth = 0;
  let index = open;
  while (index < source.length) {
    const next = skipLiteral(source, index);
    if (next !== index) {
      index = next;
      continue;
    }
    const char = source[index];
    if (char === "[" || char === "{" || char === "(") depth++;
    else if (char === "]" || char === "}" || char === ")") {
      depth--;
      if (depth === 0) return index;
    } else if (depth === 1) visit?.(index);
    index++;
  }
  return -1;
}

const skipSpace = (source: string, from: number): number => {
  let index = from;
  while (index < source.length) {
    if (/\s/.test(source[index]!)) index++;
    else if (/^\/[/*]/.test(source.slice(index, index + 2)))
      index = skipLiteral(source, index);
    else break;
  }
  return index;
};

/* The source with its strings, comments and regular expressions blanked, so a search finds only code. */
function maskLiterals(source: string): string {
  let masked = "";
  let index = 0;
  while (index < source.length) {
    const next = skipLiteral(source, index);
    masked += next === index ? source[index] : " ".repeat(next - index);
    index = Math.max(next, index + 1);
  }
  return masked;
}

/**
 * The index of the `{` of the object a config file exports: the one in `defineConfig(…)`,
 * else in `export default` or `module.exports`, directly or returned by a function.
 * Null for a variable, more than one config, or anything else that would take a guess.
 */
export function findConfigObject(source: string): number | null {
  const code = maskLiterals(source);
  const calls = [...code.matchAll(/\bdefineConfig\s*\(/g)];
  if (calls.length > 1) return null;
  const start =
    calls[0] ?? /\bexport\s+default\b|\bmodule\.exports\s*=/.exec(code);
  if (!start) return null;
  let index = skipSpace(source, start.index + start[0].length);
  if (source[index] === "{") return index;

  /* A function: `({ mode }) => ({ … })`, or one whose body returns a single object. */
  const isAsync = /^async\b/.exec(source.slice(index));
  if (isAsync) index = skipSpace(source, index + isAsync[0].length);
  if (source[index] === "(") index = findClosing(source, index) + 1;
  else index += /^[\w$]+/.exec(source.slice(index))?.[0].length ?? 0;
  index = skipSpace(source, index);
  if (index === 0 || source.slice(index, index + 2) !== "=>") return null;
  index = skipSpace(source, index + 2);
  if (source[index] === "(") {
    const inner = skipSpace(source, index + 1);
    return source[inner] === "{" ? inner : null;
  }
  if (source[index] !== "{") return null;
  const end = findClosing(source, index);
  const body = code.slice(index, end);
  const returns = [...body.matchAll(/\breturn\b/g)];
  /* Another return, as inside an `if`, would leave its own object without the edit. */
  if (returns.length !== 1) return null;
  const object = skipSpace(source, index + returns[0]!.index + "return".length);
  return source[object] === "{" ? object : null;
}

/* Where each property's value starts in the object at `open`, by name; a shorthand one has no value, and SPREAD is any `...other`. */
function readProperties(
  source: string,
  open: number,
): Map<string, number | null> {
  const starts = [open + 1];
  findClosing(source, open, (index) => {
    if (source[index] === ",") starts.push(index + 1);
  });
  const properties = new Map<string, number | null>();
  for (const start of starts) {
    const at = skipSpace(source, start);
    if (source.startsWith("...", at)) properties.set(SPREAD, null);
    const key = /^(["']?)([\w$-]+)\1\s*(:?)/.exec(source.slice(at));
    if (!key?.[2]) continue;
    properties.set(
      key[2],
      key[3] ? skipSpace(source, at + key[0].length) : null,
    );
  }
  return properties;
}

const SPREAD = "...";

/* The end of the list's last item, before any comments after it. */
function findItemsEnd(source: string, open: number, close: number): number {
  let end = open + 1;
  let index = end;
  while (index < close) {
    const isComment = /^\/[/*]/.test(source.slice(index, index + 2));
    const next = Math.max(skipLiteral(source, index), index + 1);
    if (!isComment && /\S/.test(source.slice(index, next))) end = next;
    index = next;
  }
  return end;
}

/* Adds text as the last entry of the list at `open`, in the list's own layout. */
function addToList(source: string, open: number, item: string): string | null {
  const close = findClosing(source, open);
  if (close === -1) return null;
  const inner = source.slice(open + 1, close);
  let list: string;
  if (inner.includes("\n")) {
    const indent = inner.match(/\n([ \t]+)\S/)?.[1] ?? "    ";
    const end = findItemsEnd(source, open, close) - open - 1;
    const items = inner.slice(0, end);
    const comma = items.endsWith(",") || items === "" ? "" : ",";
    const rest = inner.slice(end);
    const comments = rest.trimEnd();
    list = `${items}${comma}${comments}\n${indent}${item},${rest.slice(comments.length)}`;
  } else {
    list =
      inner.trim() === "" ? item : `${inner.replace(/,?\s*$/, "")}, ${item}`;
  }
  return `${source.slice(0, open + 1)}${list}${source.slice(close)}`;
}

/* Adds properties, one text line each, first in the object at `open`; null when it spreads another object, which may set them too. */
function addProperties(
  source: string,
  open: number,
  lines: string[],
): string | null {
  const close = findClosing(source, open);
  if (close === -1 || readProperties(source, open).has(SPREAD)) return null;
  const inner = source.slice(open + 1, close);
  if (!inner.includes("\n") && inner.trim() !== "")
    return `${source.slice(0, open + 1)} ${lines.map((line) => line.trim()).join(" ")}${source.slice(open + 1)}`;
  const outer = /(?:^|\n)([ \t]*)[^\n]*$/.exec(source.slice(0, open))?.[1];
  const step = outer?.includes("\t") ? "\t" : "  ";
  const indent = inner.match(/\n([ \t]+)\S/)?.[1] ?? `${outer ?? ""}${step}`;
  const unit = indent.includes("\t") ? "\t" : "  ";
  const block = lines
    .map((line) => `\n${indent}${line.replaceAll("\t", unit)}`)
    .join("");
  return inner.trim() === ""
    ? `${source.slice(0, open + 1)}${block}\n${outer ?? ""}${source.slice(close)}`
    : `${source.slice(0, open + 1)}${block}${source.slice(open + 1)}`;
}

/** Adds an entry to a list property of the config, creating the property; null when its value isn't a plain list. */
export function addListEntry(
  source: string,
  open: number,
  property: string,
  item: string,
): string | null {
  const properties = readProperties(source, open);
  if (!properties.has(property))
    return addProperties(source, open, [`${property}: [${item}],`]);
  const value = properties.get(property);
  return typeof value === "number" && source[value] === "["
    ? addToList(source, value, item)
    : null;
}

/**
 * Adds `key: value` inside an object property of the config, creating it after the `after`
 * property when that's a list; null when the object already sets the key or isn't written out.
 */
export function addObjectEntry(
  source: string,
  open: number,
  property: string,
  [key, value]: [key: string, value: string],
  after?: string,
): string | null {
  const properties = readProperties(source, open);
  const object = properties.get(property);
  if (properties.has(property)) {
    if (typeof object !== "number" || source[object] !== "{") return null;
    return readProperties(source, object).has(key)
      ? null
      : addProperties(source, object, [`${key}: ${value},`]);
  }
  if (properties.has(SPREAD)) return null;
  const line = `${property}: { ${key}: ${value} }`;
  const list = after ? properties.get(after) : undefined;
  const close =
    typeof list === "number" && source[list] === "["
      ? findClosing(source, list)
      : -1;
  /* A list that goes on, as in `[…].filter(Boolean)`, has nothing to follow yet. */
  if (close === -1 || !/^\s*[,}\n]/.test(source.slice(close + 1)))
    return addProperties(source, open, [`${line},`]);
  const indent = /(?:^|\n)([ \t]*)[^\n]*$/.exec(source.slice(0, list!))?.[1];
  /* Any comma that followed the list now follows the new property instead. */
  return `${source.slice(0, close + 1)},\n${indent ?? ""}${line}${source.slice(close + 1)}`;
}

/** Adds a plugin to a nested object's list, as `vite: { plugins: […] }` in an Astro config. */
export function addNestedListEntry(
  source: string,
  open: number,
  property: string,
  list: string,
  item: string,
): string | null {
  const properties = readProperties(source, open);
  if (!properties.has(property))
    return addProperties(source, open, [
      `${property}: {`,
      `\t${list}: [${item}],`,
      "},",
    ]);
  const value = properties.get(property);
  return typeof value === "number" && source[value] === "{"
    ? addListEntry(source, value, list, item)
    : null;
}
