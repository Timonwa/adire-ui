"use client";

import { useState } from "react";
import { Check, ChevronDown, TriangleAlert } from "lucide-react";
import { Badge } from "@/ui/base/badge";
import { Button } from "@/ui/base/button";
import { List, ListItem } from "@/ui/base/list";
import { Popover } from "@/ui/composites/popover";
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

/** Says every color pair passes WCAG AA, or how many problems there are, opening the list of them. */
export function ContrastStatus({
  failures,
}: {
  failures: ContrastFailure[] | null;
}) {
  const [isOpen, setIsOpen] = useState(false);
  if (failures === null) return null;
  const count = failures.length;
  return (
    <div role="status" className="flex">
      {count === 0 ? (
        <Badge tone="success" start={<Check aria-hidden="true" />}>
          Contrast passes WCAG AA
        </Badge>
      ) : (
        <Popover
          label="Contrast problems"
          showLabel
          size="lg"
          open={isOpen}
          onOpenChange={setIsOpen}
          trigger={
            <Button
              variant="soft"
              tone="warning"
              size="xs"
              radius="full"
              start={<TriangleAlert />}
              end={<ChevronDown />}
            >
              {count === 1
                ? "1 contrast problem"
                : `${count} contrast problems`}
            </Button>
          }
        >
          <List size="sm">
            {describeFailures(failures).map((line) => (
              <ListItem key={line}>{line}</ListItem>
            ))}
          </List>
        </Popover>
      )}
    </div>
  );
}
