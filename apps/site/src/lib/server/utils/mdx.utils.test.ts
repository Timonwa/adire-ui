import { createProcessor } from "@mdx-js/mdx";
import { describe, expect, it } from "vitest";
import { exampleId } from "../../../../scripts/example-id.mjs";
import { remarkPreviewFences, type MdastNode } from "./mdx.utils";

const BLOCK =
  'import { Button } from "@/ui/base/button";\n\nexport default function Demo() {\n  return <Button>Dye</Button>;\n}';

/* A page's tree after the plugin, as the MDX compiler hands it on. */
function compile(source: string): MdastNode {
  const tree = createProcessor().parse(source) as unknown as MdastNode;
  remarkPreviewFences()(tree);
  return tree;
}

const attributes = (node: MdastNode | undefined) =>
  Object.fromEntries(
    ((node?.attributes ?? []) as { name: string; value: string }[]).map(
      ({ name, value }) => [name, value],
    ),
  );

describe("remarkPreviewFences", () => {
  it("turns a preview fence into <Example> with the block's id, code and heading", () => {
    const tree = compile(
      `# Button\n\n## Indigo \`variant\`\n\nText.\n\n\`\`\`tsx preview\n${BLOCK}\n\`\`\`\n`,
    );
    const example = tree.children?.find((node) => node.name === "Example");
    expect(example?.type).toBe("mdxJsxFlowElement");
    expect(attributes(example)).toEqual({
      id: exampleId(BLOCK),
      code: BLOCK,
      title: "Indigo variant",
    });
    expect(tree.children?.some((node) => node.type === "code")).toBe(false);
  });

  it("names each example by the heading nearest above it, through nested blocks", () => {
    const tree = compile(
      `## First\n\n\`\`\`tsx preview\n${BLOCK}\n\`\`\`\n\n## Second\n\n> \`\`\`tsx preview\n> ${BLOCK.replaceAll("\n", "\n> ")}\n> \`\`\`\n`,
    );
    const titles: string[] = [];
    const walk = (node: MdastNode) => {
      if (node.name === "Example") titles.push(attributes(node).title ?? "");
      node.children?.forEach(walk);
    };
    walk(tree);
    expect(titles).toEqual(["First", "Second"]);
  });

  it("leaves a fence without a heading untitled, so Example falls back to its own name", () => {
    const example = compile(`\`\`\`tsx preview\n${BLOCK}\n\`\`\`\n`)
      .children?.[0];
    expect(example?.name).toBe("Example");
    expect(attributes(example)).not.toHaveProperty("title");
  });

  it("leaves a plain tsx fence and a preview fence in another language alone", () => {
    const tree = compile(
      `## Code\n\n\`\`\`tsx title="app.tsx"\n${BLOCK}\n\`\`\`\n\n\`\`\`css preview\na {}\n\`\`\`\n`,
    );
    expect(tree.children?.map((node) => node.type)).toEqual([
      "heading",
      "code",
      "code",
    ]);
  });
});
