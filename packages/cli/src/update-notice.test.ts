import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findUpdateNotice, isNewer, wantsNotice } from "./update-notice.js";

const DAY = 24 * 60 * 60 * 1000;

function setUp(answer: string | null | Error = "1.3.0") {
  const cacheFile = join(
    mkdtempSync(join(tmpdir(), "adire-ui-notice-")),
    "folder",
    "latest.json",
  );
  let asked = 0;
  const find = (now: number, version = "1.2.0") =>
    findUpdateNotice({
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

describe("findUpdateNotice", () => {
  it("names the newer version and how to use it", async () => {
    expect(await setUp().find(DAY)).toBe(
      "Adire UI's CLI 1.3.0 is out, and this is 1.2.0. Use it: npx adire-ui@latest",
    );
    expect(await setUp("1.2.0").find(DAY)).toBeNull();
  });

  it("asks npm once a day, and keeps saying it from the kept answer", async () => {
    const { find, asked } = setUp();
    await find(DAY);
    expect(await find(2 * DAY - 1)).toContain("1.3.0");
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
    expect(await find(DAY)).toContain("1.3.0");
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
    const notice = await findUpdateNotice({
      version: "1.2.0",
      env: {},
      cacheFile: join(file, "latest.json"),
      now: DAY,
      fetchLatest: async () => "1.3.0",
    });
    expect(notice).toContain("1.3.0");
  });

  it("keeps the answer in the system's cache folder", async () => {
    const folder = mkdtempSync(join(tmpdir(), "adire-ui-notice-"));
    await findUpdateNotice({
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
