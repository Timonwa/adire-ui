import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Served as static files. Static export can't run Cache Components or partial prefetching.
  output: "export",
  images: { unoptimized: true },
  reactCompiler: true,
  turbopack: {
    // The site compiles packages/registry/src in place, so the root is the workspace.
    root: fileURLToPath(new URL("../..", import.meta.url)),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
