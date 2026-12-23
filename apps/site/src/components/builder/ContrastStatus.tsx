import { CircleCheck, TriangleAlert } from "lucide-react";
import type { ContrastFailure } from "@/lib/utils";
import { AccordionItem } from "@/ui/components/accordion";

/** Every pair below WCAG AA, named with its mode, ratio and minimum; nothing when the check can't run. */
export function ContrastStatus({
  failures,
}: {
  failures: ContrastFailure[] | null;
}) {
  if (failures === null) return null;
  if (failures.length === 0) {
    return (
      <p className="flex items-center gap-1.5 text-success-text">
        <CircleCheck aria-hidden="true" className="size-4" />
        Every pair passes AA
      </p>
    );
  }
  return (
    <AccordionItem
      variant="soft"
      tone="warning"
      size="xs"
      headingLevel={3}
      title={
        <span className="flex items-center gap-1.5">
          <TriangleAlert aria-hidden="true" className="size-4" />
          {failures.length === 1
            ? "1 pair is"
            : `${failures.length} pairs are`}{" "}
          below AA
        </span>
      }
    >
      <ul className="flex flex-col gap-1 text-text">
        {failures.map((failure) => (
          <li
            key={`${failure.mode}-${failure.foreground}-${failure.background}`}
          >
            {failure.foreground} on {failure.background}, {failure.mode}:{" "}
            {failure.ratio.toFixed(2)}:1, needs {failure.minimum}:1
          </li>
        ))}
      </ul>
    </AccordionItem>
  );
}
