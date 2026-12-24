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
  mdxFiles,
  planExamples,
  toModule,
  toRelease,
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

describe("toRelease", () => {
  it("points every import form of @/ui/… and @/lib/utils/… at the release", () => {
    const code = [
      'import { Button } from "@/ui/base/button";',
      "import { cn } from '@/lib/utils/cn';",
      'const Table = lazy(() => import("@/ui/components/data-table"));',
      "export { Card } from '@/ui/base/card';",
      'import "@/ui/base/badge";',
    ].join("\n");
    expect(toRelease(code, "page.mdx")).toBe(
      [
        'import { Button } from "@adire/release/ui/base/button";',
        "import { cn } from '@adire/release/lib/utils/cn';",
        'const Table = lazy(() => import("@adire/release/ui/components/data-table"));',
        "export { Card } from '@adire/release/ui/base/card';",
        'import "@adire/release/ui/base/badge";',
      ].join("\n"),
    );
  });

  it("leaves packages and relative imports alone", () => {
    const code =
      'import { useState } from "react";\nimport { PALETTES } from "./palettes";';
    expect(toRelease(code, "page.mdx")).toBe(code);
  });

  it("fails on any other @/ import, naming the page and line", () => {
    const code =
      'import { Button } from "@/ui/base/button";\n\nimport { site } from "@/lib/config";';
    expect(() => toRelease(code, "content/docs/page.mdx", 10)).toThrow(
      /content\/docs\/page\.mdx:12: an example can't import "@\/lib\/config"/,
    );
    expect(() =>
      toRelease("const x = import('@/components/demo');", "a.mdx"),
    ).toThrow(/a\.mdx:1:/);
  });
});

describe("toModule", () => {
  it("makes a client module of a block with an export default", () => {
    const source = toModule(
      'import { Button } from "@/ui/base/button";\nexport default function Demo() {}',
      "a.mdx",
    );
    expect(source).toMatch(
      /^"use client";\n\nimport { Button } from "@adire\/release\/ui\/base\/button";/,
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
