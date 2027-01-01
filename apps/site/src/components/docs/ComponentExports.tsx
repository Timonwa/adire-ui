import type { ExportDoc, ExportShape } from "@/lib/types";
import { Code } from "@/ui/base/code";
import { Collapsible } from "@/ui/base/collapsible";
import { DescriptionList } from "@/ui/base/description-list";
import { DocsTable } from "@/ui/base/docs";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/base/table";
import { VisuallyHidden } from "@/ui/base/visually-hidden";
import { CodePanel } from "@/ui/blocks/CodePanel";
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
      <DocsTable regionLabel={`What ${fileName} exports`}>
        <TableHeader>
          <TableRow>
            <TableHead>Export</TableHead>
            <TableHead>Kind</TableHead>
            <TableHead>What it&apos;s for</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {exports.map((item) => (
            <TableRow key={item.name}>
              <TableHead scope="row" className="align-top">
                <Code variant="plain">{item.name}</Code>
              </TableHead>
              <TableCell>{item.kind}</TableCell>
              <TableCell>
                {item.description ? <DocText text={item.description} /> : "–"}
                {item.shape && (
                  <Collapsible
                    className="mt-1"
                    trigger={
                      <span>
                        Definition
                        <VisuallyHidden> of {item.name}</VisuallyHidden>
                      </span>
                    }
                  >
                    <ShapeView shape={item.shape} />
                  </Collapsible>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </DocsTable>
    </>
  );
}

/* An object type lists its fields; anything else shows its definition as code. */
function ShapeView({ shape }: { shape: ExportShape }) {
  if (shape.kind === "code")
    return <CodePanel code={shape.code} lang="tsx" hideCopy />;
  return (
    <DescriptionList
      items={shape.members.map((member) => ({
        term: (
          <Code variant="plain" className="whitespace-normal">
            {member.name}
            {member.optional ? "?" : ""}: {member.type}
            {member.defaultValue && ` = ${member.defaultValue}`}
          </Code>
        ),
        description: member.description && (
          <DocText text={member.description} />
        ),
      }))}
    />
  );
}
