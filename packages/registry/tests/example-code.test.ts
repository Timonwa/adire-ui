import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { DOCS_BUILDS } from "../scripts/build-docs.mjs";

/* The MCP server hands these examples to AI tools as code to copy, so each one has to
   compile against the real components in a file with nothing from Storybook in it. */

type Docs = {
  name: string;
  setup?: string;
  stories?: { name: string; kind: string; code?: string }[];
};

const docs = DOCS_BUILDS.flatMap(({ out }) =>
  readdirSync(out).map((name) => ({
    out,
    ...(JSON.parse(readFileSync(`${out}/${name}`, "utf8")) as Docs),
  })),
).filter((item) => item.setup !== undefined);

const examples = docs.flatMap((item) =>
  (item.stories ?? [])
    .filter((story) => story.kind === "example")
    .map((story) => ({
      id: `${item.out}/${item.name}: ${story.name}`,
      code: story.code ?? "",
    })),
);
const codeOf = (component: string, story: string) =>
  examples.find(({ id }) => id === `r/docs/${component}: ${story}`)?.code;

/* Each item's setup with its examples, one exported function per example, as a file beside the components. */
function typeErrors(sources: Map<string, string>): string[] {
  const config = ts.getParsedCommandLineOfConfigFile("tsconfig.json", {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: () => {},
  } as ts.ParseConfigFileHost)!;
  const options = { ...config.options, noEmit: true, noUnusedLocals: true };
  const host = ts.createCompilerHost(options);
  const { getSourceFile, fileExists, readFile } = host;
  host.getSourceFile = (path, version, ...rest) => {
    const source = sources.get(path);
    return source === undefined
      ? getSourceFile.call(host, path, version, ...rest)
      : ts.createSourceFile(path, source, version);
  };
  host.fileExists = (path) => sources.has(path) || fileExists.call(host, path);
  host.readFile = (path) => sources.get(path) ?? readFile.call(host, path);
  const program = ts.createProgram([...sources.keys()], options, host);
  return [...sources.keys()].flatMap((path) =>
    ts
      .getPreEmitDiagnostics(program, program.getSourceFile(path))
      .map((error) => {
        const line = error.file
          ? error.file.getLineAndCharacterOfPosition(error.start ?? 0).line
          : 0;
        return `${path.split("/").pop()}: ${ts.flattenDiagnosticMessageText(error.messageText, " ")} (${sources.get(path)?.split("\n")[line]?.trim()})`;
      }),
  );
}

const asFile = (setup: string, codes: string[]) =>
  [
    setup,
    ...codes.map((code, index) =>
      code.startsWith("function Example")
        ? `export const Case${index} = (() => {\n${code}\nreturn Example;\n})();`
        : `export function Case${index}() {\nreturn (\n${code}\n);\n}`,
    ),
  ].join("\n");

describe("the examples in the MCP server's docs", () => {
  it("compile against the components", () => {
    expect(examples.length).toBeGreaterThan(500);
    const sources = new Map(
      docs.map((item) => [
        resolve(
          `src/${item.out === "r/docs" ? "" : "firebase-"}${item.name}.example.tsx`,
        ),
        asFile(
          item.setup ?? "",
          (item.stories ?? []).flatMap((story) => story.code ?? []),
        ),
      ]),
    );
    expect(typeErrors(sources)).toEqual([]);
  }, 60_000);

  it("fail that check when a prop is wrong", () => {
    const setup = 'import { Button } from "@/ui/base/button";';
    const path = resolve("src/wrong.example.tsx");
    const errorsFor = (code: string) =>
      typeErrors(new Map([[path, asFile(setup, [code])]]));
    expect(errorsFor("<Button>Dye the cloth</Button>")).toEqual([]);
    expect(
      errorsFor('<Button tone="loud">Dye the cloth</Button>'),
    ).toHaveLength(1);
  }, 60_000);

  it("carry nothing from Storybook", () => {
    const leftovers = docs.flatMap((item) =>
      [
        item.setup ?? "",
        ...(item.stories ?? []).map((story) => story.code ?? ""),
      ]
        .filter((code) =>
          /storybook\/test|\bfn\(|canvasElement|\bplay:/.test(code),
        )
        .map((code) => `${item.name}: ${code.slice(0, 80)}`),
    );
    expect(leftovers).toEqual([]);
  });

  it("write a story's args as props, leaving out the ones that match a default", () => {
    expect(codeOf("button", "Default")).toBe("<Button>Dye the cloth</Button>");
    expect(codeOf("button", "Loading")).toContain("<Button loading");
    /* This story takes the arg away, so it's gone rather than undefined. */
    expect(codeOf("pagination", "RealLinks")).not.toContain("onPageChange");
  });

  it("leave out a callback that only feeds the Actions panel, but not one the component needs", () => {
    expect(codeOf("checkbox", "Default")).not.toContain("onChange");
    expect(codeOf("pagination", "Default")).toContain("onPageChange");
    /* Set by the story itself, so it's what the story shows. */
    expect(codeOf("action-bar", "WithATotalAndClear")).toContain("onClear");
  });

  it("keep the state a controlled component needs, without the calls that only log", () => {
    const code = codeOf("alert-dialog", "Default");
    expect(code).toContain("const [open, setOpen] = useState(false);");
    expect(code).toContain("open={open}");
    expect(code).not.toContain("args");
  });
});
