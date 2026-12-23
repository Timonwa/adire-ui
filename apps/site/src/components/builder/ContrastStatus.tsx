"use client";

import { useId, useState } from "react";
import { Check, ChevronDown, TriangleAlert } from "lucide-react";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import type { ContrastFailure } from "@/lib/utils";

const MODE_NAMES: Record<ContrastFailure["mode"], string> = {
  light: "light mode",
  dark: "dark mode",
  "light, high contrast": "high contrast light mode",
  "dark, high contrast": "high contrast dark mode",
};

/* A pair comes from the color it's painted with, so the reader knows which control to change. */
function getControl({ foreground, background }: ContrastFailure): string {
  const vars = `${foreground} ${background}`;
  if (vars.includes("secondary")) return "Secondary";
  if (vars.includes("accent")) return "Primary";
  return "Base";
}

const joinWords = (words: string[]) =>
  words.length < 2
    ? (words[0] ?? "")
    : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

/* One line per control, naming every mode where its colors are hard to read. */
function describeFailures(failures: ContrastFailure[]): string[] {
  const modes = new Map<string, Set<string>>();
  for (const failure of failures) {
    const control = getControl(failure);
    modes.set(
      control,
      (modes.get(control) ?? new Set()).add(MODE_NAMES[failure.mode]),
    );
  }
  return ["Primary", "Secondary", "Base"].flatMap((control) => {
    const where = modes.get(control);
    return where
      ? [
          `${control}: some text or borders are hard to read in ${joinWords([...where])}. Try another color.`,
        ]
      : [];
  });
}

/** A pill: every pair passes AA, or how many fall below it, opening the list of them. */
export function ContrastStatus({
  failures,
}: {
  failures: ContrastFailure[] | null;
}) {
  const listId = useId();
  const [isOpen, setIsOpen] = useState(false);
  if (failures === null) return null;
  const count = failures.length;
  /* contents: the pill sits in the bar's row and the list drops to a line of its own under it. */
  return (
    <div className="contents">
      <div role="status" className="flex">
        {count === 0 ? (
          <Badge
            tone="success"
            variant="soft"
            radius="full"
            className="h-7 gap-1.5 px-3 text-xs font-medium [&_svg]:size-3"
          >
            <Check aria-hidden="true" strokeWidth={2.5} />
            Every pair passes AA
          </Badge>
        ) : (
          <Button
            variant="soft"
            tone="warning"
            size="xs"
            radius="full"
            aria-expanded={isOpen}
            aria-controls={listId}
            onClick={() => setIsOpen(!isOpen)}
            start={<TriangleAlert strokeWidth={2.5} />}
            end={
              <ChevronDown
                strokeWidth={2.5}
                className={isOpen ? "rotate-180" : undefined}
              />
            }
            className="h-7 gap-1.5 px-3 text-xs font-medium [&_svg]:size-3 [&_svg]:transition-transform"
          >
            {count === 1 ? "1 pair" : `${count} pairs`} below AA
          </Button>
        )}
      </div>
      {count > 0 && (
        <div className="order-last basis-full">
          <ul
            id={listId}
            hidden={!isOpen}
            className="flex max-w-md flex-col gap-1 rounded-md border border-border bg-surface-raised p-3 text-text"
          >
            {describeFailures(failures).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
