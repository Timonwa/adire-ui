import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { createProcessor } from "@mdx-js/mdx";
import { describe, expect, it } from "vitest";
import {
  remarkPreviewFences,
  type MdastNode,
} from "@/lib/server/utils/mdx.utils";
import {
  CONTENT,
  checkImports,
  mdxFiles,
  planExamples,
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
});

describe("checkImports", () => {
  /* The site's own UI shares Adire UI's aliases, but a reader's app doesn't have it. */
  it("fails on any other @/ import, naming the page and line, and on the site's own files under Adire UI's aliases", () => {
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

    const code =
      'import { Button } from "@/ui/base/button";\n\nimport { site } from "@/lib/config";';
    expect(() => checkImports(code, "content/docs/page.mdx", 10)).toThrow(
      /content\/docs\/page\.mdx:12: an example can't import "@\/lib\/config"/,
    );
    expect(() =>
      checkImports("const x = import('@/components/demo');", "a.mdx"),
    ).toThrow(/a\.mdx:1:/);
  });
});
