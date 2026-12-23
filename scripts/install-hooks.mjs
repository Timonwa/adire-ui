// Points git at .githooks, so the pre-push check runs. pnpm runs this on install
// (`prepare`); it does nothing outside a git checkout, such as an unpacked tarball.
import { spawnSync } from "node:child_process";

const inRepo =
  spawnSync("git", ["rev-parse", "--git-dir"], { stdio: "ignore" }).status ===
  0;
if (inRepo) {
  spawnSync("git", ["config", "core.hooksPath", ".githooks"], {
    stdio: "inherit",
  });
}
