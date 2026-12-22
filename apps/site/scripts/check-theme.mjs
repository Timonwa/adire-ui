// Runs `adire check <theme|contrast>` on the site's theme. The CLI reads
// theme-variables.json from beside the theme's folder, as an installed app has it, so
// the theme is staged that way against the registry's list rather than a copy that drifts.
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const kind = process.argv[2];
if (kind !== "theme" && kind !== "contrast") {
  console.error("Usage: node scripts/check-theme.mjs <theme|contrast>");
  process.exit(1);
}

const site = fileURLToPath(new URL("..", import.meta.url));
const registry = join(site, "../../packages/registry");
const staged = mkdtempSync(join(tmpdir(), "adire-site-theme-"));
try {
  mkdirSync(join(staged, "themes"));
  copyFileSync(
    join(registry, "src/css/theme-variables.json"),
    join(staged, "theme-variables.json"),
  );
  const theme = join(staged, "themes/site-theme.css");
  copyFileSync(join(site, "src/app/site-theme.css"), theme);
  const { status } = spawnSync(
    process.execPath,
    [join(site, "../../packages/cli/dist/index.js"), "check", kind, theme],
    { stdio: "inherit" },
  );
  process.exitCode = status ?? 1;
} finally {
  rmSync(staged, { recursive: true, force: true });
}
