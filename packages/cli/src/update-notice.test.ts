import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { InstallCommand } from "./package-manager.js";
import type { Io } from "./prompt.js";
import {
  findUpdate,
  isNewer,
  offerUpdate,
  wantsNotice,
} from "./update-notice.js";

const DAY = 24 * 60 * 60 * 1000;

function setUp(answer: string | null | Error = "1.3.0") {
  const cacheFile = join(
    mkdtempSync(join(tmpdir(), "adire-ui-notice-")),
    "folder",
    "latest.json",
  );
  let asked = 0;
  const find = (now: number, version = "1.2.0") =>
    findUpdate({
      version,
      env: {},
      cacheFile,
      now,
      fetchLatest: async () => {
        asked += 1;
        if (answer instanceof Error) throw answer;
        return answer;
      },
    });
  return { cacheFile, find, asked: () => asked };
}

describe("findUpdate", () => {
  it("finds the newer version, and nothing when this is it", async () => {
    expect(await setUp().find(DAY)).toBe("1.3.0");
    expect(await setUp("1.2.0").find(DAY)).toBeNull();
  });

  it("asks npm once a day, and keeps finding it from the kept answer", async () => {
    const { find, asked } = setUp();
    await find(DAY);
    expect(await find(2 * DAY - 1)).toBe("1.3.0");
    expect(asked()).toBe(1);
    await find(2 * DAY);
    expect(asked()).toBe(2);
  });

  it("asks again when the kept time is in the future or the file is broken", async () => {
    const { find, asked, cacheFile } = setUp();
    await find(5 * DAY);
    await find(DAY);
    expect(asked()).toBe(2);
    writeFileSync(cacheFile, "not JSON");
    expect(await find(DAY)).toBe("1.3.0");
    expect(asked()).toBe(3);
  });

  it("stays quiet when npm can't be reached, and doesn't ask again that day", async () => {
    const { find, asked } = setUp(new Error("offline"));
    expect(await find(DAY)).toBeNull();
    expect(await find(DAY + 1)).toBeNull();
    expect(asked()).toBe(1);
  });

  it("works where the answer can't be kept", async () => {
    const { cacheFile } = setUp();
    const file = join(cacheFile, "..", "..", "taken");
    writeFileSync(file, "");
    const notice = await findUpdate({
      version: "1.2.0",
      env: {},
      cacheFile: join(file, "latest.json"),
      now: DAY,
      fetchLatest: async () => "1.3.0",
    });
    expect(notice).toBe("1.3.0");
  });

  it("keeps the answer in the system's cache folder", async () => {
    const folder = mkdtempSync(join(tmpdir(), "adire-ui-notice-"));
    await findUpdate({
      version: "1.2.0",
      env: { XDG_CACHE_HOME: folder },
      now: DAY,
      fetchLatest: async () => "1.3.0",
    });
    const file = join(folder, "adire-ui", "latest.json");
    expect(existsSync(file)).toBe(true);
    /* Only the time and npm's answer: nothing about the app or the person. */
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual({
      checked: DAY,
      latest: "1.3.0",
    });
  });
});

describe("offerUpdate", () => {
  function setUpOffer(
    answer: boolean,
    { manifest = {}, code = 0 as number | null, installs = true } = {},
  ) {
    const cwd = mkdtempSync(join(tmpdir(), "adire-ui-offer-"));
    writeFileSync(join(cwd, "package.json"), JSON.stringify(manifest));
    const questions: string[] = [];
    const logs: string[] = [];
    const ran: InstallCommand[] = [];
    const installed: InstallCommand[] = [];
    const io: Io = {
      interactive: true,
      log: (message) => logs.push(message),
      select: () => Promise.reject(new Error("asked")),
      pickMany: () => Promise.reject(new Error("asked")),
      confirm: async (question) => {
        questions.push(question);
        return answer;
      },
    };
    const offer = (latest = "1.3.0", now = DAY) =>
      offerUpdate(
        {
          argv: ["add", "button"],
          cwd,
          version: "1.2.0",
          env: {},
          cacheFile: join(cwd, "cache", "latest.json"),
          now,
          fetchLatest: async () => latest,
          run: (command) => {
            ran.push(command);
            return code;
          },
          install: (command) => {
            installed.push(command);
            return installs;
          },
        },
        io,
      );
    return { cwd, offer, questions, logs, ran, installed };
  }

  it("runs the same command with the new version on a yes, and asks once", async () => {
    const { cwd, offer, questions, ran, installed } = setUpOffer(true, {
      code: 3,
    });
    expect(await offer()).toBe(3);
    expect(await offer()).toBe(3);
    expect(questions).toEqual(["Use the new version?"]);
    expect(ran[1]).toEqual({
      command: "npx",
      args: ["-y", "adire-ui@1.3.0", "add", "button", "--no-update-notice"],
      cwd,
    });
    expect(installed).toEqual([]);
  });

  it("carries on with this version on a no, and asks again only for the next one", async () => {
    const { offer, questions, ran } = setUpOffer(false);
    expect(await offer()).toBeNull();
    expect(await offer("1.3.0", 3 * DAY)).toBeNull();
    expect(questions).toHaveLength(1);
    expect(await offer("1.4.0", 5 * DAY)).toBeNull();
    expect(questions).toHaveLength(2);
    expect(ran).toEqual([]);
  });

  it("updates the project's own copy when package.json lists it", async () => {
    const manifest = {
      packageManager: "pnpm@11.0.0",
      devDependencies: { "adire-ui": "1.2.0" },
    };
    const { cwd, offer, questions, installed } = setUpOffer(true, { manifest });
    expect(await offer()).toBe(0);
    expect(questions).toEqual(["Update it in this project?"]);
    expect(installed).toEqual([
      { command: "pnpm", args: ["add", "-D", "adire-ui@1.3.0"], cwd },
    ]);
    const declined = setUpOffer(false, { manifest });
    await declined.offer();
    expect(declined.installed).toEqual([]);
  });

  it("says so when the project's copy or npx fails, and still runs the command", async () => {
    const failed = setUpOffer(true, {
      manifest: { devDependencies: { "adire-ui": "1.2.0" } },
      installs: false,
      code: null,
    });
    expect(await failed.offer()).toBeNull();
    expect(failed.logs.join("\n")).toContain(
      "package.json couldn't be updated",
    );
    expect(failed.logs.at(-1)).toContain("this runs 1.2.0");
  });

  it("asks nothing when this is the newest", async () => {
    const { offer, questions } = setUpOffer(true);
    expect(await offer("1.2.0")).toBeNull();
    expect(questions).toEqual([]);
  });
});

describe("wantsNotice", () => {
  const wants = (
    argv: string[],
    { env = {}, isTerminal = true, version = "1.2.0" } = {},
  ) => wantsNotice(argv, { env, isTerminal, version });

  it("looks for a person running a command in a terminal", () => {
    expect(wants(["add", "button"])).toBe(true);
    expect(wants(["mcp", "add", "cursor"])).toBe(true);
    expect(wants(["add", "button"], { isTerminal: false })).toBe(false);
  });

  it.each([
    [["add", "button", "--yes"]],
    [["add", "button", "-y"]],
    [["add", "button", "--no-update-notice"]],
    [["mcp"]],
    [["--version"]],
    [["add", "--help"]],
    [["help", "add"]],
    [[]],
  ])("stays quiet for %j", (argv) => {
    expect(wants(argv)).toBe(false);
  });

  it.each(["CI", "NO_UPDATE_NOTIFIER", "CLAUDECODE", "CURSOR_AGENT"])(
    "stays quiet with %s set",
    (name) => {
      expect(wants(["list"], { env: { [name]: "1" } })).toBe(false);
    },
  );

  it("stays quiet in a build npm never published", () => {
    expect(wants(["list"], { version: "0.0.0" })).toBe(false);
  });
});

describe("isNewer", () => {
  it.each([
    ["1.10.0", "1.9.9", true],
    ["2.0.0", "1.9.9", true],
    ["1.0.0", "1.0.0-beta.1", true],
    ["1.0.0", "1.0.0", false],
    ["1.2.9", "1.3.0", false],
    ["next", "1.0.0", false],
  ])("%s after %s: %s", (latest, current, expected) => {
    expect(isNewer(latest, current)).toBe(expected);
  });
});
