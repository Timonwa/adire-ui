// Writes src/generated/examples/: one component file per ```tsx preview block in the docs, which
// the example frame route renders, and an index of them. The block's text is the example: the
// page shows it as the code and this file runs it, so the two can't disagree, and the site's
// typecheck covers every example. Run after scripts/fetch-release.mjs, whose release it imports.
//
// A block is a whole file, as a reader would paste it: imports through the app's aliases and an
// `export default` component. Its `@/ui/…` and `@/lib/utils/…` imports are pointed at the release.
// Files in content/examples/ (shared sample data) are written beside them the same way, imported as "./<name>".
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  watch,
  writeFileSync,
} from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createProcessor } from "@mdx-js/mdx";
import { exampleId, isPreviewFence } from "./example-id.mjs";

const SITE = fileURLToPath(new URL("..", import.meta.url));
export const CONTENT = join(SITE, "content");
const RELEASE_UI = join(SITE, "src/generated/release/ui");
const OUT = join(SITE, "src/generated/examples");
const INDEX = "index.ts";

function* walk(node) {
  yield node;
  for (const child of node.children ?? []) yield* walk(child);
}

export function* mdxFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* mdxFiles(path);
    else if (entry.name.endsWith(".mdx")) yield path;
  }
}

/* Every way a module names another: `from "…"`, `import "…"` and `import("…")`, in either quote. */
const SPECIFIER =
  /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(@\/[^"']*)\2/g;
const RELEASE_ALIASES = [
  ["@/ui/", "@adire/release/ui/"],
  ["@/lib/utils/", "@adire/release/lib/utils/"],
];

/**
 * Points an example's Adire imports at the release, as an app's imports point at its own copies.
 * Any other `@/` import is the site's own code, which a reader doesn't have, so it fails the build.
 */
export function toRelease(code, file, firstLine = 1) {
  return code.replace(SPECIFIER, (match, before, quote, specifier, offset) => {
    const alias = RELEASE_ALIASES.find(([from]) => specifier.startsWith(from));
    if (!alias) {
      const line = firstLine + code.slice(0, offset).split("\n").length - 1;
      throw new Error(
        `${file}:${line}: an example can't import "${specifier}". Import Adire through @/ui/… or @/lib/utils/…, as an app does, and shared sample data as "./<name>".`,
      );
    }
    return `${before}${quote}${alias[1]}${specifier.slice(alias[0].length)}${quote}`;
  });
}

export function toModule(code, file, firstLine = 1) {
  if (!/\bexport default\b/.test(code))
    throw new Error(
      `${file}:${firstLine}: a preview block is a whole file, with its imports and an \`export default\` component.`,
    );
  return `"use client";\n\n${toRelease(code, file, firstLine)}\n`;
}

const processor = createProcessor();

/** Each preview block in one MDX page, by id, as the module the frame runs. */
export function examplesFromMdx(source, file) {
  const examples = new Map();
  for (const node of walk(processor.parse(source))) {
    if (!isPreviewFence(node)) continue;
    // The block's code starts on the line after its opening fence.
    const firstLine = (node.position?.start.line ?? 0) + 1;
    examples.set(exampleId(node.value), toModule(node.value, file, firstLine));
  }
  return examples;
}

/** Every file src/generated/examples/ should hold, by name, with the index last. */
export function planExamples(content = CONTENT) {
  const examples = new Map();
  for (const path of mdxFiles(content))
    for (const [id, source] of examplesFromMdx(
      readFileSync(path, "utf8"),
      relative(SITE, path),
    ))
      examples.set(id, source);

  const files = new Map();
  const samples = join(content, "examples");
  if (existsSync(samples))
    for (const name of readdirSync(samples).sort())
      files.set(
        name,
        toRelease(
          readFileSync(join(samples, name), "utf8"),
          relative(SITE, join(samples, name)),
        ),
      );
  const ids = [...examples.keys()].sort();
  for (const id of ids) files.set(`${id}.tsx`, examples.get(id));
  files.set(
    INDEX,
    `import type { ComponentType } from "react";\n\n/** Every docs example, by id, loaded on demand. Written by scripts/build-examples.mjs. */\nexport const DOCS_EXAMPLES: Record<string, () => Promise<{ default: ComponentType }>> = {\n${ids
      .map((id) => `  "${id}": () => import("./${id}"),`)
      .join("\n")}\n};\n`,
  );
  return files;
}

/**
 * Writes only what changed, the index after the files it imports, and removes stale files after
 * the index stops importing them, so a running dev server never resolves a missing module.
 */
export function writeExamples(files, out = OUT) {
  mkdirSync(out, { recursive: true });
  const write = (name, content) => {
    const path = join(out, name);
    if (existsSync(path) && readFileSync(path, "utf8") === content) return;
    writeFileSync(path, content);
  };
  for (const [name, content] of files) if (name !== INDEX) write(name, content);
  write(INDEX, files.get(INDEX));
  for (const entry of readdirSync(out, { withFileTypes: true }))
    if (!files.has(entry.name))
      rmSync(join(out, entry.name), { recursive: true, force: true });
}

function build() {
  const files = planExamples();
  writeExamples(files);
  console.log(`Examples: ${files.size - 1} files in src/generated/examples.`);
}

/* Run as a script; the tests import the functions above. */
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (!existsSync(RELEASE_UI))
    throw new Error(
      "No release in src/generated/release. Run scripts/fetch-release.mjs first.",
    );
  build();

  /* `pnpm dev` keeps the examples in step with the pages as they're edited. */
  if (process.argv.includes("--watch")) {
    let timer;
    watch(CONTENT, { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          build();
        } catch (error) {
          console.error(error instanceof Error ? error.message : error);
        }
      }, 200);
    });
  }
}
