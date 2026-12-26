import { describe, expect, it } from "vitest";
import { HELP, runCli } from "./index.js";
import { version } from "./version.js";

describe("adire-ui", () => {
  it("shows help with no command", async () => {
    await expect(runCli([])).resolves.toEqual({ code: 0, output: HELP });
  });

  it("shows help for --help and -h", async () => {
    await expect(runCli(["--help"])).resolves.toMatchObject({ code: 0 });
    await expect(runCli(["-h"])).resolves.toMatchObject({ output: HELP });
  });

  it("prints the package's version", async () => {
    const result = await runCli(["--version"]);
    expect(result).toEqual({ code: 0, output: `${version}\n` });
    expect(version).toMatch(/^\d+\.\d+\.\d+/);
  });

  it("fails on an unknown command and says which", async () => {
    const result = await runCli(["instal"]);
    expect(result.code).toBe(1);
    expect(result.output).toContain('Unknown command "instal"');
  });
});
