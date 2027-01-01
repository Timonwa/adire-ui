import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runCli } from "./index.js";
import { ignoreClosedPipe } from "./closed-pipe.js";
import type { Io } from "./prompt.js";

const io = (): Io & { logs: string[] } => {
  const logs: string[] = [];
  return {
    logs,
    interactive: false,
    log: (message) => void logs.push(message),
    select: () => Promise.reject(new Error("asked")),
    pickMany: () => Promise.reject(new Error("asked")),
    confirm: () => Promise.reject(new Error("asked")),
  };
};

describe("arguments a command doesn't take", () => {
  /* An empty folder, so a command that runs anyway answers "isn't set up here" instead. */
  let dir = "";
  afterEach(() => {
    vi.restoreAllMocks();
    if (dir) rmSync(dir, { recursive: true, force: true });
  });
  const run = async (...args: string[]) => {
    dir = mkdtempSync(join(tmpdir(), "adire-ui-args-"));
    vi.spyOn(process, "cwd").mockReturnValue(dir);
    const out = io();
    const result = await runCli(args, out);
    return { ...result, logs: out.logs };
  };

  it("stops on an option it doesn't know, and runs nothing", async () => {
    const result = await run("add", "button", "--nonsense");
    expect(result).toEqual({
      code: 1,
      output:
        "add has no option --nonsense. See its options: npx adire-ui add --help\n",
      logs: [],
    });
    expect((await run("add", "button", "-x")).output).toContain("option -x");
    /* Another command's option too. */
    const borrowed = await run("add", "button", "--preset", "abc");
    expect(borrowed.code).toBe(1);
    expect(borrowed.output).toContain("add has no option --preset");
  });

  it("stops when an option's value is missing", async () => {
    for (const args of [
      ["init", "--theme"],
      ["init", "--theme", "--yes"],
    ]) {
      expect((await run(...args)).output).toBe(
        "--theme needs a value: --theme <name>\n",
      );
    }
  });

  it("stops on a name the command has no use for", async () => {
    expect((await run("init", "ocean")).output).toContain(
      `init doesn't take "ocean"`,
    );
    expect((await run("theme", "ocean", "ember")).output).toContain(
      `theme doesn't take "ember"`,
    );
  });

  it("runs with the options it does take, before or after the command", async () => {
    for (const args of [
      ["add", "button", "-y", "--dry-run", "--registry=./r"],
      ["--yes", "add", "button"],
      /* The update offer runs the command again with this one. */
      ["add", "button", "--no-update-notice"],
    ]) {
      const result = await run(...args);
      expect(result.output).toBe("");
      expect(result.logs[0]).toContain("isn't set up here");
    }
  });
});

describe("output piped to a command that stops reading", () => {
  const script = (setup: string) => `
    import { ignoreClosedPipe } from ${JSON.stringify(new URL("./closed-pipe.ts", import.meta.url).href)};
    ${setup}
    const line = "x".repeat(1024) + "\\n";
    for (let i = 0; i < 2000; i++) {
      process.stdout.write(line);
      await new Promise((done) => setImmediate(done));
    }
    process.stderr.write("finished");
  `;
  const runClosed = (setup: string) =>
    new Promise<{ code: number | null; stderr: string }>((done) => {
      const child = spawn(
        process.execPath,
        [
          "--experimental-strip-types",
          "--input-type=module",
          "-e",
          script(setup),
        ],
        { stdio: ["ignore", "pipe", "pipe"] },
      );
      let stderr = "";
      child.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString()));
      child.stdout.once("data", () => child.stdout.destroy());
      child.on("close", (code) => done({ code, stderr }));
    });

  it("finishes its work without a crash", async () => {
    const result = await runClosed("ignoreClosedPipe(process.stdout);");
    expect(result.stderr).toContain("finished");
    expect(result.code).toBe(0);
    /* Without it, the closed pipe ends the process with a stack trace. */
    const bare = await runClosed("");
    expect(bare.stderr).toMatch(/EPIPE|EOF|ENOTCONN/);
    expect(bare.code).not.toBe(0);
    /* Two Node.js processes start here, which passes 5 seconds on a busy computer. */
  }, 30_000);

  it("still reports any other failure", () => {
    let handler: (error: NodeJS.ErrnoException) => void = () => {};
    ignoreClosedPipe({
      on: (_event: "error", listener: typeof handler) => (handler = listener),
    });
    expect(() =>
      handler(Object.assign(new Error("full"), { code: "ENOSPC" })),
    ).toThrow("full");
    expect(() =>
      handler(Object.assign(new Error("gone"), { code: "EPIPE" })),
    ).not.toThrow();
  });
});
