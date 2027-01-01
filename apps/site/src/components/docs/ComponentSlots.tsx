import type { SlotDoc } from "@/lib/types";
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

/** Every part the component names with a `data-slot`, read from its markup. */
export function ComponentSlots({ slots }: { slots: SlotDoc[] }) {
  if (slots.length === 0) return null;
  return (
    <>
      <p>
        Each part carries a <code>data-slot</code>, so a selector such as{" "}
        <code>{`[data-slot="${slots[0]?.slot}"]`}</code> in your{" "}
        <code>overrides.css</code> styles every instance of it.
      </p>
      <DocsTable regionLabel="Slots">
        <TableHeader>
          <TableRow>
            <TableHead>Slot</TableHead>
            <TableHead>Element</TableHead>
            <TableHead>What it is</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {slots.map((slot) => (
            <TableRow key={slot.slot}>
              <TableHead scope="row" className="align-top">
                <Code variant="plain">{slot.slot}</Code>
              </TableHead>
              <TableCell>
                {slot.element ? (
                  <Code variant="plain">{slot.element}</Code>
                ) : (
                  "–"
                )}
              </TableCell>
              <TableCell>
                {slot.description ? <DocText text={slot.description} /> : "–"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </DocsTable>
    </>
  );
}
