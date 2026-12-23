import type { NextConfig } from "next";

/* Docs pages compile their MDX in src/lib/server/utils/mdx.utils.ts, not through the bundler. */
const nextConfig: NextConfig = {
  // Served as static files. Static export can't run Cache Components or partial prefetching.
  output: "export",
  // Every page exports as <path>/index.html, which any static host serves without rewrites.
  trailingSlash: true,
  images: { unoptimized: true },
  reactCompiler: true,
  // A page address that matches no route fails the type check (lib/config/routes.ts relies on it).
  typedRoutes: true,
  // The dev badge would show inside every preview frame.
  devIndicators: false,
  // The props tables read component types with the TypeScript compiler at build time.
  serverExternalPackages: ["typescript"],
  turbopack: {
    // Stories render on the site without Storybook; see src/lib/utils/story/storybook-test.utils.ts.
    resolveAlias: {
      "storybook/test": "./src/lib/utils/story/storybook-test.utils.ts",
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
