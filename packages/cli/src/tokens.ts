import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { findConfigRoot } from "./add.js";
import { readConfig } from "./config.js";
import {
  TOKEN_MODES,
  figmaTokenFiles,
  themeTokenSets,
} from "./design-tokens.js";
import { applyWrites, describePlan } from "./init.js";
import type { FileChange } from "./install.js";
import type { Io } from "./prompt.js";

export interface TokensOptions {
  cwd: string;
  /** The theme to export; the active one when omitted. */
  theme?: string;
  /** The folder the theme's folder goes in, from where the command runs. */
  output?: string;
  yes?: boolean;
  dryRun?: boolean;
}

class TokensError extends Error {}

export const DEFAULT_TOKENS_FOLDER = "figma-tokens";

/** Runs tokens; returns the exit code. Everything it says goes through `io`. */
export async function runTokens(
  options: TokensOptions,
  io: Io,
): Promise<number> {
  try {
    return await tokens(options, io);
  } catch (error) {
    if (error instanceof TokensError) {
      io.log(error.message);
      return 1;
    }
    throw error;
  }
}

/**
 * Writes a theme from the app's own themes folder as Figma variables: one file per mode,
 * which Figma's variables import turns into one collection with a mode per file.
 */
async function tokens(options: TokensOptions, io: Io): Promise<number> {
  const root = findConfigRoot(options.cwd);
  const config = root ? readConfig(root) : null;
  if (!root || !config) {
    throw new TokensError(
      "Adire UI isn't set up here yet. Run npx adire-ui init first.",
    );
  }
  const theme = options.theme ?? config.theme;
  const themesDir = join(root, config.css, "themes");
  const themePath = join(themesDir, `${theme}.css`);
  if (!existsSync(themePath)) {
    const themes = existsSync(themesDir)
      ? readdirSync(themesDir)
          .filter((file) => file.endsWith(".css"))
          .map((file) => file.slice(0, -".css".length))
      : [];
    throw new TokensError(
      `There's no theme called "${theme}" in ${config.css}/themes.${themes.length > 0 ? ` Themes: ${themes.join(", ")}.` : ""}`,
    );
  }

  const files = figmaTokenFiles(
    themeTokenSets(readFileSync(themePath, "utf8")),
  );
  const folder = resolve(
    options.cwd,
    options.output ?? DEFAULT_TOKENS_FOLDER,
    theme,
  );
  const writes: FileChange[] = TOKEN_MODES.map((mode) => {
    const path = join(folder, `${mode}.tokens.json`);
    return {
      path,
      content: `${JSON.stringify(files[mode], null, 2)}\n`,
      before: existsSync(path) ? readFileSync(path, "utf8") : null,
    };
  }).filter((write) => write.content !== write.before);

  if (writes.length === 0) {
    io.log(`The Figma tokens for ${theme} are already up to date.`);
    return 0;
  }
  describePlan(
    {
      writes,
      conflicts: [],
      merged: [],
      deletes: [],
      leftovers: [],
      dependencies: [],
      unplaced: [],
      installed: {},
    },
    options.cwd,
    io,
  );
  if (options.dryRun) return 0;
  if (!options.yes) {
    if (!io.interactive) {
      throw new TokensError(
        "Run it again with --yes to apply these changes without a prompt.",
      );
    }
    if (!(await io.confirm("Make these changes?"))) return 1;
  }
  applyWrites(writes);
  io.log(
    `Wrote the ${theme} theme's Figma tokens. In Figma, open the Variables view, create a new, empty collection, and drag all four files into it together: each becomes a mode. (The Import button updates one mode, so it doesn't make modes.)`,
  );
  return 0;
}
