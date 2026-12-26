import "server-only";
import { cache } from "react";
import * as runtime from "react/jsx-runtime";
import type { MDXContent } from "mdx/types";
import { evaluate } from "@mdx-js/mdx";
import rehypeShiki from "@shikijs/rehype";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { createCssVariablesTheme, type ShikiTransformer } from "shiki";
import { CODE_THEME_OPTIONS } from "@/lib/config";
import { exampleId, isPreviewFence } from "../../../../scripts/example-id.mjs";

/* "{2,4-6}" in a fence's meta, as the lines to highlight. */
function linesFrom(meta: string): Set<number> {
  const ranges = meta.match(/\{([\d,\s-]+)\}/)?.[1] ?? "";
  const lines = new Set<number>();
  for (const part of ranges.split(",")) {
    const [start = "", end = start] = part.trim().split("-");
    for (let line = Number(start); line <= Number(end); line += 1)
      lines.add(line);
  }
  return lines;
}

/* The fence's meta, as Fumadocs reads it: `title="src/app/globals.css"` names the file and
   `{2}` highlights lines, so content needs no component for either. */
const fenceMeta: ShikiTransformer = {
  name: "adire-ui:fence-meta",
  pre(node) {
    const meta = this.options.meta?.__raw ?? "";
    node.properties["data-language"] = this.options.lang;
    const title = meta.match(/title="([^"]+)"/)?.[1];
    if (title) node.properties["data-title"] = title;
  },
  line(node, line) {
    if (linesFrom(this.options.meta?.__raw ?? "").has(line))
      this.addClassToHast(node, "highlighted");
  },
};

export interface MdastNode {
  type: string;
  lang?: string | null;
  meta?: string | null;
  value?: string;
  children?: MdastNode[];
  [key: string]: unknown;
}

/* A heading's text, as the reader sees it: its text and inline code, without the marks. */
function textOf(node: MdastNode): string {
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map(textOf).join("");
}

/* A ```tsx preview fence becomes <Example>, which runs the block (scripts/build-examples.mjs wrote
   it as a component under the same id, its code's hash) and shows it as its code. The nearest
   heading above it names it for screen readers, since every card would otherwise be "Example". */
export function remarkPreviewFences() {
  return (tree: MdastNode) => {
    let heading = "";
    const visit = (node: MdastNode) => {
      node.children?.forEach((child, index) => {
        if (child.type === "heading") heading = textOf(child).trim();
        if (isPreviewFence(child)) {
          const code = child.value ?? "";
          node.children![index] = {
            type: "mdxJsxFlowElement",
            name: "Example",
            attributes: [
              {
                type: "mdxJsxAttribute",
                name: "id",
                value: exampleId(code),
              },
              { type: "mdxJsxAttribute", name: "code", value: code },
              ...(heading
                ? [{ type: "mdxJsxAttribute", name: "title", value: heading }]
                : []),
            ],
            children: [],
          };
        } else visit(child);
      });
    };
    visit(tree);
  };
}

export interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

/* Inline code of several words, such as a quoted error message, may wrap between its words;
   each word stays whole, so a token like --danger-soft never splits at its hyphen. */
export function rehypeWrappingInlineCode() {
  return (tree: HastNode) => {
    const visit = (node: HastNode, inPre: boolean) => {
      const isPre = inPre || node.tagName === "pre";
      const only = node.children?.[0];
      if (
        !isPre &&
        node.tagName === "code" &&
        node.children?.length === 1 &&
        only?.type === "text" &&
        /\s/.test(only.value?.trim() ?? "")
      ) {
        node.properties = { ...node.properties, className: ["wraps"] };
        node.children = (only.value ?? "")
          .split(/(\s+)/)
          .filter(Boolean)
          .map((part) =>
            /^\s+$/.test(part)
              ? { type: "text", value: part }
              : {
                  type: "element",
                  tagName: "span",
                  properties: {},
                  children: [{ type: "text", value: part }],
                },
          );
        return;
      }
      node.children?.forEach((child) => visit(child, isPre));
    };
    visit(tree, false);
  };
}

/**
 * One docs page's MDX, compiled here rather than by the bundler, as Fumadocs does: the
 * bundler can only pass plain options to the compiler, so plugins with functions (the fence
 * meta above) would be out of reach. Content therefore can't import anything; every
 * component comes from the map the page renders it with.
 */
export const compileMdx = cache(async (source: string): Promise<MDXContent> => {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm, remarkPreviewFences],
    rehypePlugins: [
      rehypeSlug,
      rehypeWrappingInlineCode,
      [
        rehypeShiki,
        {
          theme: createCssVariablesTheme(CODE_THEME_OPTIONS),
          addLanguageClass: true,
          transformers: [fenceMeta],
        },
      ],
    ],
  });
  return Content;
});
