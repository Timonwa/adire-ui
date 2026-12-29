import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { createProcessor } from "@mdx-js/mdx";
import { afterEach, describe, expect, it } from "vitest";
import {
  remarkPreviewFences,
  type MdastNode,
} from "@/lib/server/utils/mdx.utils";
import {
  CONTENT,
  checkImports,
  mdxFiles,
  planExamples,
  toModule,
  writeExamples,
} from "./build-examples.mjs";

describe("every docs example", () => {
  const files = planExamples();

  /* The ids each page's <Example> points at, from the MDX compiler's own plugin. */
  const pointers = [...mdxFiles(CONTENT)].flatMap((path) => {
    const tree = createProcessor().parse(
      readFileSync(path, "utf8"),
    ) as unknown as MdastNode;
    remarkPreviewFences()(tree);
    const ids: { page: string; id: string }[] = [];
    const walk = (node: MdastNode) => {
      if (node.name === "Example") {
        const id = (node.attributes as { name: string; value: string }[]).find(
          (attribute) => attribute.name === "id",
        )?.value;
        ids.push({ page: relative(CONTENT, path), id: id ?? "" });
      }
      node.children?.forEach(walk);
    };
    walk(tree);
    return ids;
  });

  const missingFrom = (plan: Map<string, string>) =>
    pointers.filter(
      ({ id }) =>
        !plan.has(`${id}.tsx`) ||
        !plan.get("index.ts")?.includes(`"${id}": () => import("./${id}")`),
    );

  it("is written as a file and listed in the index", () => {
    expect(pointers.length).toBeGreaterThan(0);
    expect(missingFrom(files)).toEqual([]);
  });

  it("is reported when the build leaves it out", () => {
    const [first] = pointers;
    const plan = new Map(files);
    plan.delete(`${first?.id}.tsx`);
    expect(missingFrom(plan)).toContainEqual(first);
  });
});

describe("checkImports", () => {
  it("keeps every import form of Adire UI's @/ui/… and @/lib/utils/… as written", () => {
    const code = [
      'import { Button } from "@/ui/base/button";',
      "import { cn } from '@/lib/utils/cn';",
      'const Table = lazy(() => import("@/ui/composites/data-table"));',
      "export { Card } from '@/ui/base/card';",
      'import "@/ui/base/badge";',
    ].join("\n");
    expect(checkImports(code, "page.mdx")).toBe(code);
  });

  it("leaves packages and relative imports alone", () => {
    const code =
      'import { useState } from "react";\nimport { PALETTES } from "./palettes";';
    expect(checkImports(code, "page.mdx")).toBe(code);
  });

  it("fails on any other @/ import, naming the page and line", () => {
    const code =
      'import { Button } from "@/ui/base/button";\n\nimport { site } from "@/lib/config";';
    expect(() => checkImports(code, "content/docs/page.mdx", 10)).toThrow(
      /content\/docs\/page\.mdx:12: an example can't import "@\/lib\/config"/,
    );
    expect(() =>
      checkImports("const x = import('@/components/demo');", "a.mdx"),
    ).toThrow(/a\.mdx:1:/);
  });

  /* The site's own UI shares Adire UI's aliases, but a reader's app doesn't have it. */
  it("fails on the site's own files under Adire UI's aliases", () => {
    for (const specifier of [
      "@/ui/base/docs",
      "@/ui/composites/docs/CopyButton",
      "@/ui/blocks/CodePanel",
      "@/lib/utils",
      "@/lib/utils/zip.utils",
    ])
      expect(() =>
        checkImports(`import x from "${specifier}";`, "a.mdx"),
      ).toThrow(`an example can't import "${specifier}"`);
  });
});

describe("toModule", () => {
  it("makes a client module of a block with an export default", () => {
    const source = toModule(
      'import { Button } from "@/ui/base/button";\nexport default function Demo() {}',
      "a.mdx",
    );
    expect(source).toBe(
      '"use client";\n\nimport { Button } from "@/ui/base/button";\nexport default function Demo() {}\n',
    );
  });

  it("fails on a block without an export default", () => {
    expect(() =>
      toModule("export function Demo() {}", "content/docs/page.mdx", 7),
    ).toThrow(/content\/docs\/page\.mdx:7: a preview block is a whole file/);
  });
});

describe("writeExamples", () => {
  let out = "";
  afterEach(() => rmSync(out, { recursive: true, force: true }));

  it("writes only changed files and removes stale ones", () => {
    out = mkdtempSync(join(tmpdir(), "examples-"));
    writeFileSync(join(out, "aaaaaaaaaaaa.tsx"), "same");
    writeFileSync(join(out, "bbbbbbbbbbbb.tsx"), "changed");
    writeFileSync(join(out, "stale.tsx"), "old");
    // Back-dated, so any rewrite shows as a newer mtime.
    const past = new Date("2026-01-01T00:00:00Z");
    for (const name of ["aaaaaaaaaaaa.tsx", "bbbbbbbbbbbb.tsx"])
      utimesSync(join(out, name), past, past);

    writeExamples(
      new Map([
        ["aaaaaaaaaaaa.tsx", "same"],
        ["bbbbbbbbbbbb.tsx", "new"],
        ["index.ts", "index"],
      ]),
      out,
    );

    expect(readdirSync(out).sort()).toEqual([
      "aaaaaaaaaaaa.tsx",
      "bbbbbbbbbbbb.tsx",
      "index.ts",
    ]);
    expect(statSync(join(out, "aaaaaaaaaaaa.tsx")).mtimeMs).toBe(
      past.getTime(),
    );
    expect(statSync(join(out, "bbbbbbbbbbbb.tsx")).mtimeMs).not.toBe(
      past.getTime(),
    );
    expect(readFileSync(join(out, "bbbbbbbbbbbb.tsx"), "utf8")).toBe("new");
  });
});
