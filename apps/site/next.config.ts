import type { NextConfig } from "next";

/* Docs pages compile their MDX in src/lib/server/utils/mdx.utils.ts, not through the bundler. */
const nextConfig: NextConfig = {
  // Static on purpose: pages that refresh themselves use up Vercel's allowance, so `revalidate` does
  // nothing once deployed. refresh-site.yml rebuilds the site daily instead.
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
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
