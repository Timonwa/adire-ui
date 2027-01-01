// Runs the examples watcher and `next dev` side by side, the way `pnpm dev` needs them, on any OS:
// a signal reaches both, and when one stops the other is stopped too, so no watcher is left behind.
// Arguments pass through to `next dev` (`pnpm dev --port 3001`).
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const SITE = fileURLToPath(new URL("..", import.meta.url));
// Next.js's own entry, run by this Node.js, so Windows needs no shell to find a `next` binary.
const NEXT = createRequire(import.meta.url).resolve("next/dist/bin/next");

const run = (args) =>
  spawn(process.execPath, args, { cwd: SITE, stdio: "inherit" });

const children = [
  run(["scripts/build-examples.mjs", "--watch"]),
  run([NEXT, "dev", ...process.argv.slice(2)]),
];

const running = (child) => child.exitCode === null && child.signalCode === null;
const stopAll = (signal = "SIGTERM") => {
  for (const child of children) if (running(child)) child.kill(signal);
};

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.on(signal, () => stopAll(signal));

// The first to stop decides the exit code; the other is stopped and awaited.
let exitCode;
for (const child of children)
  child.on("exit", (code, signal) => {
    exitCode ??= code ?? (signal ? 1 : 0);
    stopAll();
    if (!children.some(running)) process.exit(exitCode);
  });
