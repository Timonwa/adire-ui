import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/* Checks over the registry itself: theme files, the manifest, story conventions.
   They read files, so they run in node; the browser tests run in apps/storybook. */
export default defineConfig({
  resolve: {
    alias: {
      "@/lib/utils/scales": fileURLToPath(
        new URL("./src/lib/scales.ts", import.meta.url),
      ),
    },
  },
  test: {
    name: "integrity",
    include: ["tests/**/*.test.ts"],
    environment: "node",
    /* Some checks compile the whole library, which passes 5 seconds on a busy computer. */
    testTimeout: 30_000,
  },
});
