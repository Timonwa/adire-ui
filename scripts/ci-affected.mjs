// Which CI jobs a change needs, printed as GitHub step outputs (`name=value` lines).
// Anything but a pull request runs everything. A pull request that changes only Markdown
// runs nothing; one that changes a file outside packages/ and apps/ (the lockfile,
// turbo.json, a workflow) runs everything; otherwise Turborepo names the packages and
// apps affected, dependents included. TURBO_SCM_BASE (and TURBO_SCM_HEAD) set the range.
import { execFileSync } from "node:child_process";

const all = {
  any: true,
  everything: true,
  storybook: true,
  cli: true,
  samples: true,
};

function print(outputs) {
  for (const [name, value] of Object.entries(outputs)) {
    console.log(`${name}=${value}`);
  }
}

if (process.env.EVENT !== "pull_request") {
  print(all);
  process.exit(0);
}

const base = process.env.TURBO_SCM_BASE;
const head = process.env.TURBO_SCM_HEAD ?? "HEAD";
const changed = execFileSync(
  "git",
  ["diff", "--name-only", `${base}...${head}`],
  { encoding: "utf8" },
)
  .split("\n")
  .filter(Boolean)
  .filter((file) => !file.endsWith(".md"));

if (changed.length === 0) {
  print({
    any: false,
    everything: false,
    storybook: false,
    cli: false,
    samples: false,
  });
  process.exit(0);
}

if (changed.some((file) => !/^(packages|apps)\//.test(file))) {
  print(all);
  process.exit(0);
}

const { packages } = JSON.parse(
  execFileSync("pnpm", ["exec", "turbo", "ls", "--affected", "--output=json"], {
    encoding: "utf8",
  }),
);
const names = new Set(packages.items.map((item) => item.name));
print({
  any: names.size > 0,
  everything: false,
  storybook: names.has("@adire-ui/storybook"),
  cli: names.has("adire-ui"),
  samples: names.has("adire-ui") || names.has("adire-ui-registry"),
});
