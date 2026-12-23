import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { StyleSeeds } from "@/lib/types";

const STYLES_DIR = join(process.cwd(), "../../packages/registry/styles");

/* Listed as AGENTS.md orders them: Balanced, then the four opposite pairs. */
const ORDER = [
  "balanced",
  "compact",
  "roomy",
  "sharp",
  "soft",
  "plain",
  "bold",
  "crisp",
  "calm",
];

function read(source: string, name: string): string {
  return source.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim() ?? "";
}

/** Each style's corners, spacing unit and shadow drop, read from its file in packages/registry/styles. */
export function getStyleSeeds(): StyleSeeds[] {
  return ORDER.map((id) => {
    const source = readFileSync(join(STYLES_DIR, `${id}.css`), "utf8");
    return {
      id,
      name: id.charAt(0).toUpperCase() + id.slice(1),
      radius: parseFloat(read(source, "radius")) || 0,
      density: parseFloat(read(source, "density")) || 0.25,
      depth: parseFloat(read(source, "depth-y")) || 0,
    };
  });
}
