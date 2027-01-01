import { createElement, type ComponentProps } from "react";
import type { MDXComponents } from "mdx/types";
import { Image } from "@/ui/base/image";
import { Separator } from "@/ui/base/separator";
import { Anchor } from "./Anchor";
import { Callout } from "./Callout";
import { Card, Cards } from "./Cards";
import { CodeBlock } from "./CodeBlock";
import { Heading } from "./Heading";
import { Example } from "./Example";
import { MarkdownTable } from "./MarkdownTable";
import { PageTip } from "./PageTip";
import { Step, Steps } from "./Steps";
import { Tab, Tabs } from "./Tabs";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/base/table";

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
  table: MarkdownTable,
  thead: TableHeader,
  tbody: TableBody,
  tr: TableRow,
  th: TableHead,
  td: TableCell,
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

/* The site's MDX components. Adire UI's own components aren't here: a page shows one only in a
   ```tsx preview block, which the compiler turns into <Example> and runs in the page. */
const CUSTOM: MDXComponents = {
  Callout,
  Card,
  Cards,
  Example,
  PageTip,
  Step,
  Steps,
  Tab,
  Tabs,
};

/** Every MDX page's components, with a page's own entries over them, as Fumadocs passes them. */
export function getMDXComponents(overrides?: MDXComponents): MDXComponents {
  return { ...ELEMENTS, ...CUSTOM, ...overrides };
}
