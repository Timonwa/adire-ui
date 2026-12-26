import type { SlotDoc } from "@/lib/types";
import {
  DocsTable,
  DocsTableBody,
  DocsTableCell,
  DocsTableHead,
  DocsTableHeader,
} from "@/ui/base/docs";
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
      <DocsTable>
        <DocsTableHead>
          <tr>
            <DocsTableHeader>Slot</DocsTableHeader>
            <DocsTableHeader>Element</DocsTableHeader>
            <DocsTableHeader>What it is</DocsTableHeader>
          </tr>
        </DocsTableHead>
        <DocsTableBody>
          {slots.map((slot) => (
            <tr key={slot.slot}>
              <DocsTableHeader
                scope="row"
                className="py-3 font-mono text-xs font-normal text-heading"
              >
                {slot.slot}
              </DocsTableHeader>
              <DocsTableCell className="font-mono text-xs">
                {slot.element || "–"}
              </DocsTableCell>
              <DocsTableCell>
                {slot.description ? <DocText text={slot.description} /> : "–"}
              </DocsTableCell>
            </tr>
          ))}
        </DocsTableBody>
      </DocsTable>
    </>
  );
}
