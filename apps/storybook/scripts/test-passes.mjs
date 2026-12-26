// Runs the stories once per pass (.storybook/passes.ts): `node scripts/test-passes.mjs rtl dark`,
// with any Vitest flags passed through (`--maxWorkers=2`).
// With no names it runs every pass but `light`, which `vitest run` already covers.
// It runs them all before failing, so one run lists every pass that broke.
// ADIRE_UI_SKIP_PASSES=1 runs only the canary: CI runs each pass in its own parallel job.
import { spawnSync } from "node:child_process";
import { PASS_NAMES as known } from "../.storybook/passes.ts";

/* Flags (`--maxWorkers=2`) go to Vitest; the other arguments name passes. */
const flags = process.argv.slice(2).filter((arg) => arg.startsWith("-"));
const asked = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
const unknown = asked.filter((name) => !known.includes(name));
if (unknown.length > 0) {
  console.error(
    `Not a pass: ${unknown.join(", ")}. The passes: ${known.join(", ")}.`,
  );
  process.exit(1);
}
const passes =
  asked.length > 0 ? asked : known.filter((name) => name !== "light");

/* The canary story must fail with both rules, or axe isn't running and every pass
   below would pass for nothing. */
console.log("\n▶ Canary: the accessibility check runs");
const canary = spawnSync(
  "pnpm",
  ["exec", "vitest", "run", "--project", "storybook", ...flags, "canary/"],
  {
    encoding: "utf8",
    env: { ...process.env, ADIRE_UI_CANARY: "1" },
    shell: process.platform === "win32",
  },
);
const canaryOutput = `${canary.stdout}${canary.stderr}`;
const missing = ["(button-name)", "(target-size)"].filter(
  (rule) => !canaryOutput.includes(rule),
);
if (canary.status === 0 || missing.length > 0) {
  console.error(canaryOutput);
  console.error(
    `The canary story didn't fail as it should (missing: ${missing.join(", ") || "a failure"}). The accessibility check isn't running.`,
  );
  process.exit(1);
}
console.log("The canary failed as expected: axe is running.");

if (process.env.ADIRE_UI_SKIP_PASSES === "1") {
  console.log(
    `\nSkipped the passes (ADIRE_UI_SKIP_PASSES=1): ${passes.join(", ")}`,
  );
  process.exit(0);
}

const failed = [];
for (const pass of passes) {
  console.log(`\n▶ Pass: ${pass}`);
  const result = spawnSync(
    "pnpm",
    ["exec", "vitest", "run", "--project", "storybook", ...flags],
    {
      stdio: "inherit",
      env: { ...process.env, ADIRE_UI_PASS: pass },
      shell: process.platform === "win32",
    },
  );
  if (result.status !== 0) failed.push(pass);
}

if (failed.length > 0) {
  console.error(`\nFailed passes: ${failed.join(", ")}`);
  process.exit(1);
}
console.log(`\nEvery pass passed: ${passes.join(", ")}`);
