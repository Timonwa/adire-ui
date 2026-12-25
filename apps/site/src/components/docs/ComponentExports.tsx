import type { ExportDoc, ExportShape } from "@/lib/types";
import {
  DocsTable,
  DocsTableBody,
  DocsTableCell,
  DocsTableHead,
  DocsTableHeader,
} from "@/ui/base/docs";
import { DocText } from "./DocText";

/** Everything the component's file exports, with its kind and doc comment. */
export function ComponentExports({
  fileName,
  exports,
  lead = true,
}: {
  fileName: string;
  exports: ExportDoc[];
  /** Off when the page introduces the table itself, as a utility page does. */
  lead?: boolean;
}) {
  return (
    <>
      {lead && (
        <p>
          Everything <code>{fileName}</code> exports, so your own components can
          take the same props and values.
        </p>
      )}
      <DocsTable>
        <DocsTableHead>
          <tr>
            <DocsTableHeader>Export</DocsTableHeader>
            <DocsTableHeader>Kind</DocsTableHeader>
            <DocsTableHeader>What it&apos;s for</DocsTableHeader>
          </tr>
        </DocsTableHead>
        <DocsTableBody>
          {exports.map((item) => (
            <tr key={item.name}>
              <DocsTableHeader
                scope="row"
                className="py-3 font-mono text-xs font-normal text-heading"
              >
                {item.name}
              </DocsTableHeader>
              <DocsTableCell>{item.kind}</DocsTableCell>
              <DocsTableCell>
                {item.description ? <DocText text={item.description} /> : "–"}
                {item.shape && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs font-medium text-muted hover:text-heading">
                      Definition
                      <span className="sr-only"> of {item.name}</span>
                    </summary>
                    <ShapeView shape={item.shape} />
                  </details>
                )}
              </DocsTableCell>
            </tr>
          ))}
        </DocsTableBody>
      </DocsTable>
    </>
  );
}

/* An object type lists its fields; anything else shows its definition as code. */
function ShapeView({ shape }: { shape: ExportShape }) {
  if (shape.kind === "code") {
    return (
      <pre className="mt-2 overflow-x-auto rounded-lg border border-border bg-surface-raised px-3 py-2 font-mono text-xs leading-5 whitespace-pre-wrap">
        <code>{shape.code}</code>
      </pre>
    );
  }
  return (
    <dl className="mt-2 flex flex-col gap-2">
      {shape.members.map((member) => (
        <div key={member.name}>
          <dt className="font-mono text-xs text-heading">
            {member.name}
            {member.optional ? "?" : ""}:{" "}
            <span className="text-secondary-text">{member.type}</span>
            {member.defaultValue && (
              <span className="text-muted"> = {member.defaultValue}</span>
            )}
          </dt>
          {member.description && (
            <dd className="text-xs text-muted">
              <DocText text={member.description} />
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
