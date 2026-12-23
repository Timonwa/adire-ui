import "server-only";
import type { StyleSeeds } from "@/lib/types";
import { readReleaseStyle } from "@/lib/server/data/release.data";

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

/** Each style's corners, spacing unit and shadow drop, read from the release's style files. */
export function getStyleSeeds(): StyleSeeds[] {
  return ORDER.map((id) => {
    const source = readReleaseStyle(id);
    return {
      id,
      name: id.charAt(0).toUpperCase() + id.slice(1),
      radius: parseFloat(read(source, "radius")) || 0,
      density: parseFloat(read(source, "density")) || 0.25,
      depth: parseFloat(read(source, "depth-y")) || 0,
    };
  });
}
