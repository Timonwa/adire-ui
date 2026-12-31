import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import * as scales from "../src/lib/scales";

const SRC = join(import.meta.dirname, "../src");

type ScaleExport = [name: string, value: unknown];

const isSizeTable = ([, value]: ScaleExport): boolean =>
  typeof value === "object" &&
  scales.SIZES.every(
    (size) =>
      typeof (value as Record<string, unknown> | null)?.[size] === "string",
  );

/* One row of a size table, such as `px-3 text-sm`, matches by chance, so a size table is
   compared whole and everything else class by class. A lone class is a token already. */
const EXPORTS: ScaleExport[] = Object.entries(scales);
const SHARED = EXPORTS.filter((entry) => !isSizeTable(entry)).flatMap(
  ([name, value]) =>
    (typeof value === "string"
      ? [value]
      : typeof value === "object" && value !== null && !Array.isArray(value)
        ? Object.values(value)
        : []
    )
      .filter((entry): entry is string => typeof entry === "string")
      .map((classes) => ({ name, classes: classes.split(/\s+/) }))
      .filter(({ classes }) => classes.length > 1),
);
const SIZE_TABLES = EXPORTS.filter(isSizeTable).map(([name, value]) => ({
  name,
  row: scales.SIZES.map((size) => (value as Record<string, string>)[size]).join(
    "|",
  ),
}));

const files = ["base", "composites"].flatMap((tier) =>
  readdirSync(join(SRC, tier))
    .filter((file) => /\.tsx?$/.test(file) && !/\.(stories|test)\./.test(file))
    .map((file) => `${tier}/${file}`),
);

function readCode(file: string): string {
  return readFileSync(join(SRC, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
}

function findCopies(code: string): string[] {
  const literals = [...code.matchAll(/"([^"\n]*)"|`([^`]*)`/g)].map(
    (match) => new Set((match[1] ?? match[2] ?? "").split(/\s+/)),
  );
  return SHARED.filter(({ classes }) =>
    literals.some((literal) => classes.every((name) => literal.has(name))),
  ).map(({ name }) => name);
}

function findSizeTableCopies(code: string): string[] {
  const found: string[] = [];
  for (const [, body = ""] of code.matchAll(/= \{\n([\s\S]*?)\n\};/g)) {
    const columns = new Map<string, string[]>();
    for (const size of scales.SIZES) {
      const step = body.match(
        new RegExp(
          `^  "?${size}"?: (?:\\{([^\\n]*|[\\s\\S]*?\\n  )\\}|"([^"]*)")`,
          "m",
        ),
      );
      const pairs = step?.[2]
        ? [["", step[2]]]
        : [...(step?.[1] ?? "").matchAll(/(\w+): "([^"]*)"/g)].map((pair) => [
            pair[1] ?? "",
            pair[2] ?? "",
          ]);
      for (const [column = "", value = ""] of pairs) {
        columns.set(column, [...(columns.get(column) ?? []), value]);
      }
    }
    for (const values of columns.values()) {
      const table = SIZE_TABLES.find(({ row }) => row === values.join("|"));
      if (table) found.push(table.name);
    }
  }
  return found;
}

describe("shared looks are written once, in scales.ts", () => {
  it.each(files)("%s uses the shared constants", (file) => {
    const code = readCode(file);
    expect(findCopies(code), "use the constant from scales.ts").toEqual([]);
    expect(findSizeTableCopies(code), "use the table from scales.ts").toEqual(
      [],
    );
  });

  it("finds a copied look and a copied size table", () => {
    expect(findCopies('className="mt-1.5 block text-muted"')).toContain(
      "FIELD_DESCRIPTION",
    );
    /* A constant beside the copy, whose own braces must not end the row early. */
    const table = scales.SIZES.map(
      (size) =>
        `  "${size}": {\n    field: \`\${FIELD["${size}"]} px-3\`,\n    label: "${scales.TEXT_CLASSES[size]}",\n  },`,
    ).join("\n");
    expect(findSizeTableCopies(`const SIZES = {\n${table}\n};`)).toEqual([
      "TEXT_CLASSES",
    ]);
  });
});
