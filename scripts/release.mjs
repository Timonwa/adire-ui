// The Release workflow's publish step. With no changesets pending, changesets/action
// publishes any version not yet on npm, so until the first version PR has bumped the CLI
// past 0.0.0, this stops before anything is built, published or tagged.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const { version } = JSON.parse(
  readFileSync(
    new URL("../packages/cli/package.json", import.meta.url),
    "utf8",
  ),
);

if (version === "0.0.0") {
  console.log("adire is still 0.0.0, so there is no version to publish yet.");
} else {
  execSync("pnpm --filter adire build && changeset publish", {
    stdio: "inherit",
  });
}
