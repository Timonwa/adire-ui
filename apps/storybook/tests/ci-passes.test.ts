import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { PASSES, PASS_NAMES } from "../.storybook/passes.ts";

/* CI lists the passes by hand in its matrix, so a pass added to passes.ts would
   otherwise never run there; light runs in verify. */
it("runs every pass but light in CI's passes matrix, in its own browser", () => {
  const ci = readFileSync("../../.github/workflows/ci.yml", "utf8");
  const matrix = Object.fromEntries(
    [...ci.matchAll(/\{ pass: ([a-z-]+), browser: ([a-z]+) \}/g)].map(
      ([, pass, browser]) => [pass, browser],
    ),
  );
  const expected = Object.fromEntries(
    PASS_NAMES.filter((name) => name !== "light").map((name) => [
      name,
      PASSES[name].browser,
    ]),
  );
  expect(matrix).toEqual(expected);
});
