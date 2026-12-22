import { spawnSync } from "node:child_process";
import type { PackageManager } from "./detect.js";

export interface InstallCommand {
  command: string;
  args: string[];
  cwd: string;
}

export interface InstallTarget {
  packageManager: PackageManager;
  /** The package the dependencies belong to. */
  dir: string;
  /** Set in a workspace: npm and yarn add to a workspace package from the root, by name. */
  workspace?: { root: string; packageName: string };
}

/** The command that adds `packages` to the target package, once, with its own package manager. */
export function getInstallCommand(
  target: InstallTarget,
  packages: string[],
): InstallCommand {
  const { packageManager, dir, workspace } = target;
  if (packageManager === "npm") {
    return workspace
      ? {
          command: "npm",
          args: ["install", "--workspace", workspace.packageName, ...packages],
          cwd: workspace.root,
        }
      : { command: "npm", args: ["install", ...packages], cwd: dir };
  }
  if (packageManager === "yarn" && workspace) {
    return {
      command: "yarn",
      args: ["workspace", workspace.packageName, "add", ...packages],
      cwd: workspace.root,
    };
  }
  /* pnpm, bun and yarn outside a workspace all add to the package in the current folder. */
  return { command: packageManager, args: ["add", ...packages], cwd: dir };
}

export function runInstall(command: InstallCommand): boolean {
  const result = spawnSync(command.command, command.args, {
    cwd: command.cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  return result.status === 0;
}
