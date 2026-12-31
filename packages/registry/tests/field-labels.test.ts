import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(import.meta.dirname, "../src");

/* A choice's label sits beside or around its control, which Label isn't laid out for. */
const LABELS_A_CHOICE = [
  "base/checkbox.tsx",
  "base/choice-card.tsx",
  "base/choice-switch.tsx",
  "base/radio.tsx",
  "base/switch.tsx",
  "composites/file-upload.tsx",
  "composites/rating.tsx",
  "composites/segmented-control.tsx",
];

/* These name a group or a list, which a `<label>` can't point at, with a legend or a span. */
const NAMES_A_GROUP = [
  "composites/code-input.tsx",
  "composites/color-picker.tsx",
  "composites/file-upload.tsx",
  "composites/listbox.tsx",
  "composites/rating.tsx",
  "composites/segmented-control.tsx",
];

const files = ["base", "composites"].flatMap((tier) =>
  readdirSync(join(SRC, tier))
    .filter((file) => /\.tsx$/.test(file) && !/\.stories\./.test(file))
    .map((file) => `${tier}/${file}`),
);

function readCode(file: string): string {
  return readFileSync(join(SRC, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
}

const drawsALabel = (code: string) => /<label[\s>]/.test(code);
const usesTheLabelLook = (code: string) => /\bFIELD_LABEL\b/.test(code);

describe("a field shows its label with Label", () => {
  const others = files.filter((file) => file !== "base/label.tsx");

  it("no other component draws its own", () => {
    expect(
      others.filter((file) => drawsALabel(readCode(file))),
      "use Label from @/ui/base/label",
    ).toEqual(LABELS_A_CHOICE);
    expect(
      others.filter((file) => usesTheLabelLook(readCode(file))),
      "use Label from @/ui/base/label",
    ).toEqual(NAMES_A_GROUP);
  });

  it("finds a label drawn by hand", () => {
    expect(drawsALabel("<label\n  htmlFor={id}>")).toBe(true);
    expect(drawsALabel("<Label htmlFor={id}>")).toBe(false);
    expect(usesTheLabelLook("cn(FIELD_LABEL, size)")).toBe(true);
    expect(usesTheLabelLook("FIELD_LABEL_CLASSES[size]")).toBe(false);
  });
});
