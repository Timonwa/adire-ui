import type { PropDoc } from "@/lib/types";
import { getPropsElement } from "@/lib/utils";
import { Badge } from "@/ui/base/badge";
import { Code } from "@/ui/base/code";
import { DocsTable } from "@/ui/base/docs";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/base/table";
import { DocText } from "./DocText";

/** Every prop the component declares itself, read from its types. */
export function ComponentProps({
  title,
  props,
  elements,
  takesOtherProps,
}: {
  title: string;
  props: PropDoc[];
  elements: string[];
  /** False when the table lists every prop the component takes, so the lead doesn't promise an element's. */
  takesOtherProps: boolean;
}) {
  if (props.length === 0) return null;
  const { element, isLink } = getPropsElement(props, elements);
  return (
    <>
      {takesOtherProps ? (
        <p>
          {title} also takes every prop of{" "}
          {element ? <code>{`<${element}>`}</code> : "the element it renders"}
          {isLink && (
            <>
              , or of <code>{"<a>"}</code> when it has an <code>href</code>
            </>
          )}
          , including <code>ref</code>.
        </p>
      ) : (
        <p>{title} takes these props:</p>
      )}
      <DocsTable regionLabel={`${title} props`} className="min-w-[44rem]">
        <TableHeader>
          <TableRow>
            <TableHead>Prop</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Default</TableHead>
            <TableHead>What it&apos;s for</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {props.map((prop) => (
            <TableRow key={prop.name}>
              <TableHead scope="row" className="align-top">
                <Code variant="plain">{prop.name}</Code>{" "}
                {prop.required && (
                  <Badge tone="danger" size="xs">
                    required
                  </Badge>
                )}
              </TableHead>
              <TableCell>
                <Code
                  variant="plain"
                  /* The site keeps inline code on one line; a long type has to wrap. */
                  className="whitespace-normal text-secondary-text"
                >
                  {prop.type}
                </Code>
              </TableCell>
              <TableCell>
                <DefaultValue value={prop.defaultValue} />
              </TableCell>
              <TableCell>
                {prop.description ? <DocText text={prop.description} /> : "–"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </DocsTable>
    </>
  );
}

/* A default said in words names its code in backticks; any other is code itself. */
function DefaultValue({ value }: { value: PropDoc["defaultValue"] }) {
  if (!value) return "–";
  if (value.includes("`")) return <DocText text={value} />;
  return (
    <Code variant="plain" className="whitespace-normal">
      {value}
    </Code>
  );
}
