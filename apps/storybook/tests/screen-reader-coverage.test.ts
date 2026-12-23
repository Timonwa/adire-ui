import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

const registry = fileURLToPath(
  new URL("../../../packages/registry/src/", import.meta.url),
);

/* Every component's stories have a screen-reader test beside the others here, reading
   what a screen reader says for them. */
it("has a screen-reader test for every story file", () => {
  const missing = ["base", "components"].flatMap((tier) =>
    readdirSync(`${registry}${tier}`)
      .filter((file) => file.endsWith(".stories.tsx"))
      .map((file) => file.replace(".stories.tsx", ".test.tsx"))
      .filter(
        (test) =>
          !existsSync(
            fileURLToPath(new URL(`./screen-reader/${test}`, import.meta.url)),
          ),
      ),
  );
  expect(missing).toEqual([]);
});
