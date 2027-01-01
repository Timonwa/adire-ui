// Writes src/generated/examples/: one component file per ```tsx preview block in the docs, which
// the page's <Example> renders in place, and an index of them. The block's text is the example: the
// page shows it as the code and this file runs it, so the two can't disagree, and the site's
// typecheck covers every example.
//
// A block is a whole file, as a reader would paste it: imports through the app's aliases and an
// `export default` component. Its Adire UI imports resolve to packages/registry/src through the site's
// tsconfig paths, as written. Files in content/examples/ (shared sample data) are written beside
// them the same way, imported as "./<name>".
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
/* What `npx adire-ui add` installs in an app: a component file, or one of Adire UI's helpers. The site's
   own files share these aliases (`@/ui/base/docs`, `@/lib/utils/index`), so they're named exactly. */
const ADIRE_UI_IMPORT =
  /^@\/(?:ui\/(?:base|composites)\/(?!docs$)[\w-]+|lib\/utils\/(?:cn|scales|number|refs|dom|state|focus|dismiss|anchor))$/;

/**
 * Returns an example's code as written, after checking each `@/` import is one of Adire UI's. Any other
 * is the site's own code, which a reader doesn't have, so it fails the build with its page and line.
 */
export function checkImports(code, file, firstLine = 1) {
  for (const match of code.matchAll(SPECIFIER)) {
    const specifier = match[3];
    if (ADIRE_UI_IMPORT.test(specifier)) continue;
    const line = firstLine + code.slice(0, match.index).split("\n").length - 1;
    throw new Error(
      `${file}:${line}: an example can't import "${specifier}". Import Adire UI through @/ui/… or @/lib/utils/…, as an app does, and shared sample data as "./<name>".`,
    );
  }
  return code;
}

export function toModule(code, file, firstLine = 1) {
  if (!/\bexport default\b/.test(code))
    throw new Error(
      `${file}:${firstLine}: a preview block is a whole file, with its imports and an \`export default\` component.`,
    );
  return `"use client";\n\n${checkImports(code, file, firstLine)}\n`;
}

const processor = createProcessor();

/** Each preview block in one MDX page, by id, as the module its <Example> renders. */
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
    for (const name of readdirSync(samples)
      .filter((file) => /\.tsx?$/.test(file))
      .sort())
      files.set(
        name,
        checkImports(
          readFileSync(join(samples, name), "utf8"),
          relative(SITE, join(samples, name)),
        ),
      );
  const ids = [...examples.keys()].sort();
  for (const id of ids) files.set(`${id}.tsx`, examples.get(id));
  files.set(
    INDEX,
    `import type { ComponentType } from "react";\n\n/** Every docs example, by id, loaded on demand; a right-to-left one may also export \`English\`. Written by scripts/build-examples.mjs. */\nexport const DOCS_EXAMPLES: Record<string, () => Promise<{ default: ComponentType; English?: ComponentType }>> = {\n${ids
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
