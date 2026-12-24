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
import { fileURLToPath } from "node:url";
import { createProcessor } from "@mdx-js/mdx";
import { exampleId } from "./example-id.mjs";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const CONTENT = join(SITE, "content");
const SAMPLES = join(CONTENT, "examples");
const RELEASE_UI = join(SITE, "src/generated/release/ui");
const OUT = join(SITE, "src/generated/examples");

const isPreview = (node) =>
  node.type === "code" &&
  node.lang === "tsx" &&
  /\bpreview\b/.test(node.meta ?? "");

function* walk(node) {
  yield node;
  for (const child of node.children ?? []) yield* walk(child);
}

function* mdxFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* mdxFiles(path);
    else if (entry.name.endsWith(".mdx")) yield path;
  }
}

/* An example and its sample data import Adire as an app does; here that's the release. */
const toRelease = (code) =>
  code
    .replaceAll('from "@/ui/', 'from "@adire/release/ui/')
    .replaceAll('from "@/lib/utils/', 'from "@adire/release/lib/utils/');

function toModule(code, where) {
  if (!/\bexport default\b/.test(code))
    throw new Error(
      `${where}: a preview block is a whole file, with its imports and an \`export default\` component.`,
    );
  return `"use client";\n\n${toRelease(code)}\n`;
}

if (!existsSync(RELEASE_UI))
  throw new Error(
    "No release in src/generated/release. Run scripts/fetch-release.mjs first.",
  );

const processor = createProcessor();

function build() {
  const examples = new Map();
  for (const file of mdxFiles(CONTENT)) {
    const tree = processor.parse(readFileSync(file, "utf8"));
    for (const node of walk(tree)) {
      if (!isPreview(node)) continue;
      const where = `${relative(SITE, file)}:${node.position?.start.line}`;
      examples.set(exampleId(node.value), toModule(node.value, where));
    }
  }

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  if (existsSync(SAMPLES))
    for (const file of readdirSync(SAMPLES))
      writeFileSync(
        join(OUT, file),
        toRelease(readFileSync(join(SAMPLES, file), "utf8")),
      );
  for (const [id, source] of examples)
    writeFileSync(join(OUT, `${id}.tsx`), source);
  writeFileSync(
    join(OUT, "index.ts"),
    `import type { ComponentType } from "react";\n\n/** Every docs example, by id, loaded on demand. Written by scripts/build-examples.mjs. */\nexport const DOCS_EXAMPLES: Record<string, () => Promise<{ default: ComponentType }>> = {\n${[
      ...examples.keys(),
    ]
      .map((id) => `  "${id}": () => import("./${id}"),`)
      .join("\n")}\n};\n`,
  );
  console.log(`Examples written: ${examples.size}.`);
}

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
