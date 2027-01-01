import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const SRC = fileURLToPath(new URL("./src", import.meta.url));
const REGISTRY = fileURLToPath(
  new URL("../../packages/registry/src", import.meta.url),
);

export default defineConfig({
  resolve: {
    /* tsconfig.json's paths in the same order; the first match wins here. */
    alias: [
      {
        find: "server-only",
        replacement: `${SRC}/testing/server-only.ts`,
      },
      {
        find: /^@\/ui\/(base|composites)\/docs(\/.*)?$/,
        replacement: `${SRC}/ui/$1/docs$2`,
      },
      { find: /^@\/ui\/(base|composites)\//, replacement: `${REGISTRY}/$1/` },
      {
        find: /^@\/lib\/utils\/(cn|scales|number|refs|dom|state|focus|dismiss|anchor|button-classes)$/,
        replacement: `${REGISTRY}/lib/$1.ts`,
      },
      { find: /^@\//, replacement: `${SRC}/` },
    ],
  },
  test: { include: ["src/**/*.test.ts", "scripts/**/*.test.ts"] },
});
