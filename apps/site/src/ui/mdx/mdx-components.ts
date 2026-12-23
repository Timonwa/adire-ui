import { createElement, type ComponentProps } from "react";
import type { MDXComponents } from "mdx/types";
import type { ComponentEntry } from "@/lib/types";
import { Image } from "@/ui/base/image";
import { Separator } from "@/ui/base/separator";
import { Anchor } from "./Anchor";
import { Callout } from "./Callout";
import { Card, Cards } from "./Cards";
import { CodeBlock } from "./CodeBlock";
import { Heading } from "./Heading";
import { bindPreview, Preview } from "./Preview";
import { Step, Steps } from "./Steps";
import { Tab, Tabs } from "./Tabs";
import {
  DocsTable,
  DocsTableBody,
  DocsTableCell,
  DocsTableHead,
  DocsTableHeader,
} from "@/ui/base/docs";

/* Markdown's own elements, drawn as the design draws them. Lists, blockquotes and inline code
   need no component: the prose styles and globals.css draw them. */
const ELEMENTS: MDXComponents = {
  a: Anchor,
  pre: CodeBlock,
  h2: (props: ComponentProps<"h2">) =>
    createElement(Heading, { as: "h2", ...props }),
  h3: (props: ComponentProps<"h3">) =>
    createElement(Heading, { as: "h3", ...props }),
  h4: (props: ComponentProps<"h4">) =>
    createElement(Heading, { as: "h4", ...props }),
  table: DocsTable,
  thead: DocsTableHead,
  tbody: DocsTableBody,
  th: DocsTableHeader,
  td: DocsTableCell,
  hr: () => createElement(Separator, { className: "my-8" }),
  img: ({ src, alt, width, height, title }: ComponentProps<"img">) =>
    createElement(Image, {
      src: typeof src === "string" ? src : "",
      alt: alt ?? "",
      width,
      height,
      title,
    }),
};

/* The site's MDX components. Adire's own components aren't here: a page shows one only as a
   story from the latest release, through `<Preview story="…" of="<tier>/<name>" />`. */
const CUSTOM: MDXComponents = {
  Callout,
  Card,
  Cards,
  Preview,
  Step,
  Steps,
  Tab,
  Tabs,
};

/** Every MDX page's components, with a page's own entries over them, as Fumadocs passes them. */
export function getMDXComponents(overrides?: MDXComponents): MDXComponents {
  return { ...ELEMENTS, ...CUSTOM, ...overrides };
}

/** The entries a component page adds: `<Preview story="…" />` shows that component's stories without `of`. */
export function getComponentMDXComponents(
  component: ComponentEntry,
): MDXComponents {
  return { Preview: bindPreview(component) };
}
