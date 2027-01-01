import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";

/* CI lists the sample apps by hand in its matrix, so a new one would otherwise never run there. */
it("runs every sample app in CI's samples matrix", () => {
  const ci = readFileSync(
    new URL("../../../.github/workflows/ci.yml", import.meta.url),
    "utf8",
  );
  const matrix = /^ +app: \[([^\]]+)\]$/m.exec(ci)?.[1]?.split(", ");
  const apps = readdirSync(new URL("../sample-apps", import.meta.url), {
    withFileTypes: true,
  })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  expect(matrix).toEqual(apps.sort());
});
