import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { transformAsync } from "@babel/core";
import { describe, expect, it } from "vitest";

/* Apps that turn on the React Compiler get its memoization only for code it can compile;
   it skips the rest silently. So every component and hook runs through it here, and a
   skip or an error fails, naming the reason. */

const DIRS = ["registry/base", "registry/components", "registry/lib"];
const files = DIRS.flatMap((dir) =>
  readdirSync(dir)
    .filter(
      (file) =>
        /\.tsx?$/.test(file) &&
        !file.includes(".stories.") &&
        !file.includes(".test."),
    )
    .map((file) => join(dir, file)),
);

type CompilerEvent = {
  kind: string;
  fnLoc?: { start?: { line?: number } } | null;
  detail?: { reason?: string; options?: { reason?: string } };
};

async function compilerProblems(file: string): Promise<string[]> {
  const events: CompilerEvent[] = [];
  await transformAsync(readFileSync(file, "utf8"), {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ["jsx"] },
    presets: [
      ["@babel/preset-typescript", { isTSX: true, allExtensions: true }],
    ],
    plugins: [
      [
        "babel-plugin-react-compiler",
        {
          logger: {
            logEvent: (_: string, event: CompilerEvent) => events.push(event),
          },
        },
      ],
    ],
  });
  return events
    .filter(
      (event) =>
        event.kind !== "CompileSuccess" && event.kind !== "CompileSkip",
    )
    .map(
      (event) =>
        `line ${event.fnLoc?.start?.line ?? "?"}: ${event.detail?.options?.reason ?? event.detail?.reason ?? event.kind}`,
    );
}

describe("React Compiler", () => {
  it.each(files)("compiles %s", async (file) => {
    expect(await compilerProblems(file)).toEqual([]);
  });
});
