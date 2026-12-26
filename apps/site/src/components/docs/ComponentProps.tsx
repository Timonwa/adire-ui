import type { PropDoc } from "@/lib/types";
import { getPropsElement } from "@/lib/utils";
import {
  DocsTable,
  DocsTableBody,
  DocsTableCell,
  DocsTableHead,
  DocsTableHeader,
} from "@/ui/base/docs";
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
      <DocsTable className="min-w-[44rem]">
        <DocsTableHead>
          <tr>
            <DocsTableHeader>Prop</DocsTableHeader>
            <DocsTableHeader>Type</DocsTableHeader>
            <DocsTableHeader>Default</DocsTableHeader>
            <DocsTableHeader>What it&apos;s for</DocsTableHeader>
          </tr>
        </DocsTableHead>
        <DocsTableBody>
          {props.map((prop) => (
            <tr key={prop.name}>
              <DocsTableHeader scope="row" className="py-3 font-normal">
                <code className="font-mono text-heading">{prop.name}</code>
                {prop.required && (
                  <span className="ms-1.5 rounded-sm bg-danger-soft px-1.5 py-0.5 text-2xs font-medium text-danger-text">
                    required
                  </span>
                )}
              </DocsTableHeader>
              <DocsTableCell className="font-mono text-xs leading-5 text-secondary-text">
                {prop.type}
              </DocsTableCell>
              <DocsTableCell className="font-mono text-xs text-muted">
                {prop.defaultValue ?? "–"}
              </DocsTableCell>
              <DocsTableCell>
                {prop.description ? <DocText text={prop.description} /> : "–"}
              </DocsTableCell>
            </tr>
          ))}
        </DocsTableBody>
      </DocsTable>
    </>
  );
}
