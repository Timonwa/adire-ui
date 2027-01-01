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
  it("turns each preview fence into an <Example> named by the heading nearest above it, through nested blocks", () => {
    const tree = compile(
      `## First \`variant\`\n\n\`\`\`tsx preview\n${BLOCK}\n\`\`\`\n\n## Second\n\n> \`\`\`tsx preview\n> ${BLOCK.replaceAll("\n", "\n> ")}\n> \`\`\`\n`,
    );
    const examples: Record<string, string>[] = [];
    const types: string[] = [];
    const walk = (node: MdastNode) => {
      types.push(node.type);
      if (node.name === "Example") examples.push(attributes(node));
      node.children?.forEach(walk);
    };
    walk(tree);
    const block = { id: exampleId(BLOCK), code: BLOCK };
    expect(examples).toEqual([
      { ...block, title: "First variant" },
      { ...block, title: "Second" },
    ]);
    expect(types).not.toContain("code");
  });
});
