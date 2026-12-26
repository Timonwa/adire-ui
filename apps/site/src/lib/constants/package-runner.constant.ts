/* How each package manager runs a package's binary without installing it, as in `npx adire-ui`. */
export const PACKAGE_RUNNERS = {
  npm: { label: "npm", run: "npx" },
  pnpm: { label: "pnpm", run: "pnpm dlx" },
  yarn: { label: "Yarn", run: "yarn dlx" },
  bun: { label: "Bun", run: "bunx" },
} as const;

export type PackageManager = keyof typeof PACKAGE_RUNNERS;

/** The package managers in the order the docs list them; a place that leads with another orders its own. */
export const PACKAGE_MANAGERS: readonly PackageManager[] = [
  "npm",
  "pnpm",
  "yarn",
  "bun",
];

export function isPackageManager(value: string): value is PackageManager {
  return value in PACKAGE_RUNNERS;
}
