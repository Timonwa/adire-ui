import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

/* Opens the page itself, because VS Code's terminal opens a file:// link in the editor. */
export function showPage(path, message) {
  const url = String(pathToFileURL(path));
  console.log(`\n${message}\n${url}`);
  if (!process.stdout.isTTY || process.env.CI) return;
  const [command, ...args] = {
    darwin: ["open", url],
    win32: ["cmd", "/c", "start", "", url],
  }[process.platform] ?? ["xdg-open", url];
  /* With no browser to open, the printed link is enough. */
  spawn(command, args, { stdio: "ignore", detached: true })
    .on("error", () => {})
    .unref();
}
