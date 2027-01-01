import { createHash } from "node:crypto";
import { existsSync, realpathSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { findConfigRoot } from "./add.js";
import { readConfig, type AdireUiConfig } from "./config.js";
import { UserError } from "./errors.js";
import type { RunInstall } from "./package-manager.js";
import type { Io } from "./prompt.js";
import { chooseRegistry } from "./registry.js";

export type Json =
  null | boolean | number | string | Json[] | { [key: string]: Json };
export type Args = Record<string, unknown>;

export interface McpOptions {
  cwd: string;
  /** --registry, ahead of ADIRE_UI_REGISTRY and adire-ui.json. */
  registry?: string;
  /** Runs the package manager; tests pass their own so nothing is installed. */
  install?: RunInstall;
  /** Where a release's registry is read from; tests pass their own folders. */
  releaseRegistry?: (version: string) => string | null;
  /** Aborted when the client cancels the call. */
  signal?: AbortSignal;
  /** The website the docs pages are read from; tests pass their own. */
  website?: string;
}

interface Property {
  type: "string" | "boolean" | "array";
  description: string;
  enum?: readonly string[];
  items?: { type: "string" };
  minItems?: number;
}

export interface Tool {
  name: string;
  title: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, Property>;
    required?: string[];
    additionalProperties: false;
  };
  annotations: {
    readOnlyHint: boolean;
    destructiveHint?: boolean;
    openWorldHint: boolean;
  };
  run(options: McpOptions, args: Args): Promise<Json>;
}

/** A failure the model can read and recover from. */
export class ToolError extends UserError {}

/** The `dir` every tool that reads the app takes. */
export const DIR: Property = {
  type: "string",
  description:
    "The app's folder, from the folder this server runs in. Only for a monorepo, where it's the app to work on, such as apps/web",
};

/** Stops on an argument the tool doesn't take or can't use, naming what it does take. */
export function checkArgs({ name, inputSchema }: Tool, args: Args): void {
  const { properties, required = [] } = inputSchema;
  for (const key of required)
    if (args[key] === undefined)
      throw new ToolError(
        `${name} needs "${key}": ${properties[key]?.description}.`,
      );
  for (const [key, value] of Object.entries(args)) {
    const property = properties[key];
    if (!property)
      throw new ToolError(
        `${name} has no argument "${key}". It takes: ${Object.keys(properties).join(", ")}.`,
      );
    const isRight =
      property.type === "array"
        ? Array.isArray(value) &&
          value.length >= (property.minItems ?? 0) &&
          value.every((entry) => typeof entry === "string" && entry !== "")
        : typeof value === property.type && value !== "";
    if (!isRight)
      throw new ToolError(
        `"${key}" must be ${property.type === "array" ? "a list of names" : `a ${property.type}`}.`,
      );
    if (property.enum && !property.enum.includes(value as string))
      throw new ToolError(
        `"${key}" can't be "${String(value)}". It takes: ${property.enum.join(", ")}.`,
      );
  }
}

const isInside = (root: string, path: string) =>
  path === root || path.startsWith(root.endsWith(sep) ? root : root + sep);

/** The options with `dir` applied; the folder must be inside the one the server runs in. */
export function inDir(options: McpOptions, args: Args): McpOptions {
  if (typeof args.dir !== "string") return options;
  const root = resolve(options.cwd);
  const cwd = resolve(root, args.dir);
  const outside = new ToolError(`"dir" must be a folder inside ${root}.`);
  if (!isInside(root, cwd)) throw outside;
  if (!existsSync(cwd) || !statSync(cwd).isDirectory())
    throw new ToolError(`There's no folder at ${args.dir}.`);
  /* A link inside the folder can still lead out of it. */
  if (!isInside(realpathSync(root), realpathSync(cwd))) throw outside;
  return { ...options, cwd };
}

export interface Context {
  registry: string;
  /** The folder holding adire-ui.json, when the app has one. */
  root: string | null;
  config: AdireUiConfig | null;
}

/* Read on every call, so an install or theme change mid-session shows in the next answer. */
export async function readContext(options: McpOptions): Promise<Context> {
  const root = findConfigRoot(options.cwd);
  const config = root ? readConfig(root) : null;
  const registry = await chooseRegistry(
    options.registry,
    options.cwd,
    undefined,
    { registry: config?.registry, root: root ?? options.cwd },
  );
  return { registry, root, config };
}

/** An Io that keeps what a command says, since stdout carries the protocol, and can't be asked anything. */
export function captureIo(): { io: Io; text: () => string } {
  const lines: string[] = [];
  const cannotAsk = () =>
    Promise.reject(new ToolError("This needs an answer from a person."));
  return {
    text: () => lines.join("\n").trim(),
    io: {
      interactive: false,
      log: (message) => void lines.push(message),
      select: cannotAsk,
      pickMany: cannotAsk,
      confirm: cannotAsk,
    },
  };
}

export const hashPlan = (value: unknown): string =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 12);
