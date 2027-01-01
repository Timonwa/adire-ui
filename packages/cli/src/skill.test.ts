import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { runAdd } from "./add.js";
import { writeConfig } from "./config.js";
import type { Io } from "./prompt.js";
import { detectSkillFolders, runSkill } from "./skill.js";

/* The registry's own build, so these install the real skill. */
const REGISTRY = fileURLToPath(new URL("../../registry/r", import.meta.url));

function project(...markers: string[]): string {
  const dir = mkdtempSync(join(tmpdir(), "adire-ui-skill-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "app" }));
  for (const marker of markers) {
    /* A name with an extension is a file (CLAUDE.md); the rest are folders (.cursor). */
    if (/.\.[a-z]+$/i.test(marker)) writeFileSync(join(dir, marker), "");
    else mkdirSync(join(dir, marker), { recursive: true });
  }
  return dir;
}

function answering(confirm: boolean, select = 0, interactive = true) {
  const logs: string[] = [];
  const questions: string[] = [];
  const io: Io = {
    interactive,
    log: (message) => logs.push(message),
    pickMany: async () => null,
    select: async (question, choices) => {
      questions.push(question);
      return choices[select]!.value;
    },
    confirm: async (question) => {
      questions.push(question);
      return confirm;
    },
  };
  return { io, logs, questions };
}

const options = (
  cwd: string,
  more: { yes?: boolean; dryRun?: boolean } = {},
) => ({
  cwd,
  registry: REGISTRY,
  yes: more.yes ?? false,
  dryRun: more.dryRun ?? false,
});

const SKILL = ".claude/skills/adire-ui/SKILL.md";
const AGENTS_SKILL = ".agents/skills/adire-ui/SKILL.md";

describe("detectSkillFolders", () => {
  it("offers the folder each tool the project uses reads, and .claude/skills when none shows", () => {
    expect(detectSkillFolders(project())).toEqual(["claude"]);
    expect(detectSkillFolders(project(".cursor"))).toEqual(["claude"]);
    expect(detectSkillFolders(project("AGENTS.md"))).toEqual(["agents"]);
    expect(detectSkillFolders(project("CLAUDE.md", ".codex"))).toEqual([
      "claude",
      "agents",
    ]);
  });
});

describe("runSkill", () => {
  it("asks where and whether, then installs the skill with its references", async () => {
    const dir = project("CLAUDE.md");
    const { io, questions } = answering(true);
    expect(await runSkill(options(dir), io)).toBe(0);
    expect(questions).toEqual([
      "Where should Adire UI's agent skill go?",
      "Install Adire UI's agent skill?",
    ]);
    expect(readFileSync(join(dir, SKILL), "utf8")).toMatch(
      /^---\nname: adire-ui\n/,
    );
    expect(
      existsSync(join(dir, ".claude/skills/adire-ui/references/components.md")),
    ).toBe(true);
  });

  it("writes nothing when the user says no, or on a dry run", async () => {
    const dir = project();
    expect(await runSkill(options(dir), answering(false).io)).toBe(1);
    expect(
      await runSkill(options(dir, { dryRun: true }), answering(true).io),
    ).toBe(0);
    expect(existsSync(join(dir, ".claude"))).toBe(false);
  });

  it("asks for --yes without a terminal, and with it installs where the project's tools read", async () => {
    const dir = project("AGENTS.md");
    const quiet = answering(true, 0, false);
    expect(await runSkill(options(dir), quiet.io)).toBe(1);
    expect(quiet.logs.at(-1)).toContain("--yes");
    expect(existsSync(join(dir, ".agents"))).toBe(false);

    expect(
      await runSkill(options(dir, { yes: true }), answering(true).io),
    ).toBe(0);
    expect(existsSync(join(dir, AGENTS_SKILL))).toBe(true);
    expect(existsSync(join(dir, SKILL))).toBe(false);
  });

  it("installs into both folders when asked", async () => {
    const dir = project();
    expect(await runSkill(options(dir), answering(true, 2).io)).toBe(0);
    expect(existsSync(join(dir, SKILL))).toBe(true);
    expect(existsSync(join(dir, AGENTS_SKILL))).toBe(true);
  });

  it("writes the code samples with the app's import aliases", async () => {
    const dir = project();
    writeConfig(dir, {
      theme: "default",
      stylesheet: "src/app.css",
      css: "src/adire-ui",
      ui: { dir: "src/components/ui", import: "~/components/ui" },
      lib: { dir: "src/lib", import: "~/lib" },
      installed: {},
    });
    await runSkill(options(dir, { yes: true }), answering(true).io);
    const skill = readFileSync(join(dir, SKILL), "utf8");
    expect(skill).toContain('from "~/components/ui/base/button"');
    expect(skill).not.toContain('from "@/ui/base/button"');
  });

  it("says when the skill is up to date, and lists a changed file to replace", async () => {
    const dir = project();
    await runSkill(options(dir, { yes: true }), answering(true).io);
    const again = answering(true);
    expect(await runSkill(options(dir, { yes: true }), again.io)).toBe(0);
    expect(again.logs).toEqual([
      "Adire UI's agent skill is already installed and up to date.",
    ]);

    writeFileSync(join(dir, SKILL), "old\n");
    const update = answering(true);
    await runSkill(options(dir, { yes: true }), update.io);
    expect(update.logs[0]).toBe(`Change:\n  ${SKILL}`);
    expect(readFileSync(join(dir, SKILL), "utf8")).not.toBe("old\n");
  });
});

describe("adire-ui add skill", () => {
  it("points to adire-ui skill, which asks where the files go", async () => {
    const dir = project();
    const { io, logs } = answering(true);
    await expect(
      runAdd(
        {
          cwd: dir,
          items: ["skill"],
          registry: REGISTRY,
          yes: true,
          dryRun: false,
        },
        io,
      ),
    ).resolves.toBe(1);
    expect(logs).toEqual([
      "Install Adire UI's agent skill: npx adire-ui skill",
    ]);
    expect(existsSync(join(dir, ".claude"))).toBe(false);
  });
});
