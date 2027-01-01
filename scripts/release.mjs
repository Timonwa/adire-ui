// The Release workflow's publish step. With no changesets pending, changesets/action
// publishes any version not yet on npm, so until the first version PR has bumped the CLI
// past 0.0.0, this stops before anything is built, published or tagged.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const ATTEMPTS = 3;

const { version } = JSON.parse(
  readFileSync(
    new URL("../packages/cli/package.json", import.meta.url),
    "utf8",
  ),
);

if (version === "0.0.0") {
  console.log(
    "adire-ui is still 0.0.0, so there is no version to publish yet.",
  );
} else {
  execSync("pnpm --filter adire-ui build", { stdio: "inherit" });
  // changeset publish skips versions already on npm, so a retry after a transient npm
  // failure publishes only what's left.
  for (let attempt = 1; ; attempt++) {
    try {
      execSync("changeset publish", { stdio: "inherit" });
      break;
    } catch (error) {
      if (attempt === ATTEMPTS) throw error;
      console.log(
        `Publishing failed; trying again (${attempt + 1} of ${ATTEMPTS}).`,
      );
      await sleep(attempt * 15_000);
    }
  }
}
