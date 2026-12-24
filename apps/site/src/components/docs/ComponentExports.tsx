import type { ExportDoc } from "@/lib/types";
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
}: {
  fileName: string;
  exports: ExportDoc[];
}) {
  return (
    <>
      <p>
        Everything <code>{fileName}</code> exports, so your own components can
        take the same props and values.
      </p>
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
              </DocsTableCell>
            </tr>
          ))}
        </DocsTableBody>
      </DocsTable>
    </>
  );
}
