// Runs the built CLI on a copy of each app in sample-apps/, one per kind of project Adire UI
// supports: init, add --all and theme, then the app's own type check and build with a page
// that uses the components. Needs `pnpm build` first.
//   node scripts/test-sample-apps.mjs             every app
//   node scripts/test-sample-apps.mjs vite astro  only these
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const CLI = here("../dist/index.js");
const REGISTRY = process.env.ADIRE_UI_REGISTRY ?? here("../../registry/r");
const THEME = "ocean";

const page = (from) => `import { NightMarket } from "${from}";

export default function Home() {
  return <NightMarket />;
}
`;

/* Where each app keeps the component that uses Adire UI, the page that shows it, and its build. */
const APPS = {
  nextjs: {
    component: "src/app/night-market.tsx",
    page: ["src/app/page.tsx", page("./night-market")],
    built: ".next/static",
  },
  vite: {
    component: "src/night-market.tsx",
    page: ["src/App.tsx", page("./night-market")],
    built: "dist",
    starterCss: "src/index.css",
  },
  "react-router": {
    component: "app/night-market.tsx",
    page: ["app/routes/home.tsx", page("../night-market")],
    built: "build/client",
  },
  "tanstack-start": {
    component: "src/night-market.tsx",
    page: [
      "src/routes/index.tsx",
      `import { createFileRoute } from "@tanstack/react-router";
import { NightMarket } from "../night-market";

export const Route = createFileRoute("/")({ component: NightMarket });
`,
    ],
    built: "dist/client",
  },
  astro: {
    component: "src/night-market.tsx",
    page: [
      "src/pages/index.astro",
      (source) =>
        source
          .replace(
            "---\n",
            '---\nimport { NightMarket } from "../night-market";\n',
          )
          .replace("<h1>Astro</h1>", "<NightMarket client:load />"),
    ],
    built: "dist",
  },
  monorepo: {
    component: "apps/web/app/night-market.tsx",
    page: ["apps/web/app/page.tsx", page("./night-market")],
    built: "apps/web/.next/static",
    config: "packages/ui",
    /* `npm install --workspace` skips the other packages' own dependencies. */
    installFirst: true,
  },
};

/* A table, a menu and a control with state, so the build holds client code and themed classes. */
const component = (ui) => `"use client";

import { useState } from "react";
import { Button } from "${ui}/base/button";
import { Switch } from "${ui}/base/switch";
import { DataTable } from "${ui}/composites/data-table";
import { Menu } from "${ui}/composites/menu";
import { ThemeModeToggle } from "${ui}/composites/theme-mode-toggle";

const CLOTHS = [
  { id: "sky", name: "Sky", price: 20 },
  { id: "midnight", name: "Midnight", price: 45 },
];

export function NightMarket() {
  const [open, setOpen] = useState(true);
  return (
    <main>
      <h1>Night market</h1>
      <ThemeModeToggle mode="light" onModeChange={() => {}} />
      <Switch
        label="Open tonight"
        checked={open}
        onChange={(event) => setOpen(event.target.checked)}
      />
      <Menu
        label="Cloth actions"
        trigger={<Button tone="neutral">Actions</Button>}
        items={[{ id: "sell", label: "Sell", onSelect: () => setOpen(false) }]}
      />
      <DataTable
        caption="Cloths"
        rows={CLOTHS}
        rowKey={(cloth) => cloth.id}
        columns={[
          { id: "name", header: "Cloth", cell: (cloth) => cloth.name, rowHeader: true },
          { id: "price", header: "Price", cell: (cloth) => cloth.price },
        ]}
      />
    </main>
  );
}
`;

function run(cwd, command, args) {
  const { status, stdout, stderr } = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    shell: process.platform === "win32",
    env: { ...process.env, ADIRE_UI_REGISTRY: REGISTRY },
  });
  const output = `${stdout ?? ""}${stderr ?? ""}`;
  if (status !== 0)
    throw new Error(`${command} ${args.join(" ")} failed:\n${output}`);
  return output;
}

const filesIn = (dir, extension) =>
  readdirSync(dir, { recursive: true })
    .filter((path) => path.endsWith(extension))
    .map((path) => readFileSync(join(dir, path), "utf8"));

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function testApp(name) {
  const app = APPS[name];
  /* The real path, since macOS's temp folder is a link and some bundlers compare paths. */
  const dir = realpathSync(mkdtempSync(join(tmpdir(), `adire-ui-${name}-`)));
  cpSync(here(`../sample-apps/${name}`), dir, { recursive: true });
  const adireUi = (...args) => run(dir, process.execPath, [CLI, ...args]);

  const manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const packageManager = manifest.packageManager.split("@")[0];

  if (app.installFirst) run(dir, packageManager, ["install"]);
  const setup = adireUi("init", "--yes");
  if (app.starterCss) {
    check(
      setup.includes(`from ${app.starterCss}`),
      `init doesn't say what to remove from ${app.starterCss}:\n${setup}`,
    );
    const path = join(dir, app.starterCss);
    const imports = readFileSync(path, "utf8").match(/^@import .*$/gm) ?? [];
    writeFileSync(path, `${imports.join("\n")}\n`);
  }
  adireUi("add", "--all", "--yes");
  adireUi("theme", THEME, "--yes");
  adireUi("theme", "check");
  const config = JSON.parse(
    readFileSync(join(dir, app.config ?? "", "adire-ui.json"), "utf8"),
  );
  check(config.theme === THEME, `The theme is ${config.theme}, not ${THEME}.`);
  const again = adireUi("update", "--yes");
  check(
    again.includes("Everything is up to date"),
    `A fresh install already has updates:\n${again}`,
  );

  writeFileSync(join(dir, app.component), component(config.ui.import));
  const [path, content] = app.page;
  writeFileSync(
    join(dir, path),
    typeof content === "string"
      ? content
      : content(readFileSync(join(dir, path), "utf8")),
  );
  run(dir, packageManager, ["run", "build"]);

  const built = join(dir, app.built);
  const css = filesIn(built, ".css").join("\n");
  check(css.includes("data-mode"), "The built CSS has no theme in it.");
  check(css.includes(".bg-accent"), "The built CSS has no component classes.");
  check(
    filesIn(built, ".js").some((code) => code.includes("Cloth actions")),
    "The built JavaScript doesn't have the page's components.",
  );
}

const asked = process.argv.slice(2);
const unknown = asked.filter((name) => !(name in APPS));
if (unknown.length > 0) {
  console.error(
    `No sample app called ${unknown.join(", ")}. Use: ${Object.keys(APPS).join(", ")}.`,
  );
  process.exit(1);
}

let failed = false;
for (const name of asked.length > 0 ? asked : Object.keys(APPS)) {
  const start = Date.now();
  try {
    testApp(name);
    console.log(
      `${name}: passed in ${Math.round((Date.now() - start) / 1000)}s`,
    );
  } catch (error) {
    failed = true;
    console.error(`${name}: FAILED\n${error.message}`);
  }
}
process.exitCode = failed ? 1 : 0;
