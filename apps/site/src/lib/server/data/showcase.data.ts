import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ShowcaseProject } from "@/lib/types";

const FILE = "content/showcase/projects.json";

const isText = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

/* Entries arrive by pull request, so a malformed one fails the build with its place in the file. */
function readProject(entry: unknown, index: number): ShowcaseProject {
  const fields = (entry && typeof entry === "object" ? entry : {}) as Record<
    string,
    unknown
  >;
  for (const key of ["name", "url", "tagline", "image"] as const)
    if (!isText(fields[key]))
      throw new Error(`${FILE}, entry ${index + 1}, needs a "${key}"`);
  const image = fields.image as string;
  if (!existsSync(join(process.cwd(), "public", image)))
    throw new Error(
      `${FILE}, entry ${index + 1}: no screenshot at public${image}`,
    );
  return {
    name: fields.name as string,
    url: fields.url as string,
    tagline: fields.tagline as string,
    image,
  };
}

export function listShowcaseProjects(): ShowcaseProject[] {
  const entries: unknown = JSON.parse(
    readFileSync(join(process.cwd(), FILE), "utf8"),
  );
  if (!Array.isArray(entries)) throw new Error(`${FILE} must hold a list`);
  return entries.map(readProject);
}
