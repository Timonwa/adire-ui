import { existsSync } from "node:fs";
import { join, relative } from "node:path";
import { findConfigRoot } from "./add.js";
import { readConfig, type AdireUiConfig } from "./config.js";
import { detectProject } from "./detect.js";
import { applyWrites } from "./init.js";
import { rewriteImports } from "./install.js";
import type { Io } from "./prompt.js";
import {
  chooseRegistry,
  fetchItem,
  RegistryError,
  type FetchedItem,
} from "./registry.js";
import { PendingFiles } from "./setup.js";

export const SKILL_ITEM = "skill";
const SOURCE = "skills/adire-ui/";

/* Where AI tools read project skills: .claude/skills by Claude Code, Cursor and GitHub Copilot,
   .agents/skills by Codex, Gemini CLI, OpenCode, Cursor and GitHub Copilot. */
export const SKILL_FOLDERS = {
  claude: {
    dir: ".claude/skills/adire-ui",
    tools: "Claude Code, Cursor and GitHub Copilot",
    markers: [
      ".claude",
      "CLAUDE.md",
      ".mcp.json",
      ".cursor",
      ".vscode",
      ".github",
    ],
  },
  agents: {
    dir: ".agents/skills/adire-ui",
    tools: "Codex, Gemini CLI, OpenCode, Cursor and GitHub Copilot",
    markers: [".agents", ".codex", ".gemini", ".opencode", "AGENTS.md"],
  },
} as const;

export type SkillFolder = keyof typeof SKILL_FOLDERS;

/** The folders to offer first: the ones the project's tools read, or .claude/skills when none shows. */
export function detectSkillFolders(root: string): SkillFolder[] {
  const found = (Object.keys(SKILL_FOLDERS) as SkillFolder[]).filter((key) =>
    SKILL_FOLDERS[key].markers.some((marker) => existsSync(join(root, marker))),
  );
  return found.length > 0 ? found : ["claude"];
}

/** Writes the skill's files into each folder, with code samples using the app's import aliases. */
export function planSkill(
  root: string,
  folders: SkillFolder[],
  item: FetchedItem,
  config: AdireUiConfig | null,
  pending: PendingFiles,
): void {
  for (const folder of folders) {
    for (const file of item.files) {
      if (!file.path.startsWith(SOURCE)) continue;
      const path = join(
        root,
        SKILL_FOLDERS[folder].dir,
        file.path.slice(SOURCE.length),
      );
      pending.write(
        path,
        config ? rewriteImports(file.content, config) : file.content,
      );
    }
  }
}

/** Asks which folders the skill goes in, offering the detected ones first. */
export async function chooseSkillFolders(
  root: string,
  io: Io,
): Promise<SkillFolder[]> {
  const detected = detectSkillFolders(root);
  const choices: { label: string; value: SkillFolder[] }[] = [
    {
      label: `${SKILL_FOLDERS.claude.dir} (${SKILL_FOLDERS.claude.tools})`,
      value: ["claude"],
    },
    {
      label: `${SKILL_FOLDERS.agents.dir} (${SKILL_FOLDERS.agents.tools})`,
      value: ["agents"],
    },
    { label: "Both", value: ["claude", "agents"] },
  ];
  const preferred = detected.length > 1 ? 2 : detected[0] === "agents" ? 1 : 0;
  return io.select(
    "Where should Adire UI's agent skill go?",
    choices,
    preferred,
  );
}

/** Lists files to create and change, as the other commands list theirs. */
export function describeFileChanges(
  pending: PendingFiles,
  root: string,
  io: Io,
): void {
  const show = (path: string) => relative(root, path).split("\\").join("/");
  const changes = pending.changes();
  const created = changes
    .filter((c) => c.before === null)
    .map((c) => `  ${show(c.path)}`);
  const changed = changes
    .filter((c) => c.before !== null)
    .map((c) => `  ${show(c.path)}`);
  if (created.length > 0) io.log(`Create:\n${created.join("\n")}`);
  if (changed.length > 0) io.log(`Change:\n${changed.join("\n")}`);
}

/* Where tools open the project: the workspace root in a monorepo, which also covers its apps. */
export function skillRoot(cwd: string): string {
  const project = detectProject(cwd);
  return project.workspace?.root ?? project.dir;
}

export interface SkillOptions {
  cwd: string;
  registry?: string;
  yes: boolean;
  dryRun: boolean;
}

/** `adire-ui skill`: installs or updates Adire UI's agent skill, after showing where and asking. */
export async function runSkill(options: SkillOptions, io: Io): Promise<number> {
  const root = skillRoot(options.cwd);
  let configRoot: string | null = null;
  try {
    configRoot = findConfigRoot(options.cwd);
  } catch {
    /* Several packages with an adire-ui.json: the samples keep Adire UI's own aliases. */
  }
  const config = configRoot ? readConfig(configRoot) : null;
  let item: FetchedItem;
  try {
    const registry = await chooseRegistry(
      options.registry,
      options.cwd,
      io.log,
      configRoot ? { registry: config?.registry, root: configRoot } : undefined,
    );
    item = await fetchItem(registry, SKILL_ITEM);
  } catch (error) {
    if (error instanceof RegistryError) {
      io.log(`Couldn't read Adire UI's agent skill: ${error.message}`);
      return 1;
    }
    throw error;
  }

  if (!options.yes && !options.dryRun && !io.interactive) {
    io.log(
      "Run it again with --yes to install the agent skill without a prompt.",
    );
    return 1;
  }
  const folders =
    options.yes || options.dryRun
      ? detectSkillFolders(root)
      : await chooseSkillFolders(root, io);
  const pending = new PendingFiles();
  planSkill(root, folders, item, config, pending);
  if (pending.changes().length === 0) {
    io.log("Adire UI's agent skill is already installed and up to date.");
    return 0;
  }
  describeFileChanges(pending, root, io);
  if (options.dryRun) return 0;
  if (!options.yes && !(await io.confirm("Install Adire UI's agent skill?")))
    return 1;
  applyWrites(pending.changes());
  io.log(
    `Adire UI's agent skill is installed for ${folders.map((f) => SKILL_FOLDERS[f].tools).join(", and ")}. Run npx adire-ui skill again to update it.`,
  );
  return 0;
}
