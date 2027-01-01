import { Children, isValidElement, type ReactNode } from "react";
import { DocsTable } from "@/ui/base/docs";
import type { TableProps } from "@/ui/base/table";
import { textOf } from "./CodeBlock";

const childrenOf = (node: ReactNode): ReactNode[] =>
  isValidElement<{ children?: ReactNode }>(node)
    ? Children.toArray(node.props.children)
    : [];

/** A Markdown table, named after its columns, so a keyboard can reach it and scroll it when it's wider than the page. */
export function MarkdownTable(props: TableProps) {
  const [head] = Children.toArray(props.children);
  const [row] = childrenOf(head);
  const columns = childrenOf(row).map(textOf).filter(Boolean);
  return <DocsTable regionLabel={`Table: ${columns.join(", ")}`} {...props} />;
}
