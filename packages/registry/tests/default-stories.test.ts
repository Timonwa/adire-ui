import { existsSync, readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

/* `Default` answers one question: what's the least I have to write, and what does it look
   like? So it passes what the component requires, a name where screen readers need one, and
   the few props below that a component shows nothing useful without. */

/* Name the component for screen readers. */
const NAMES = new Set(["label", "aria-label", "alt", "children"]);

/* Optional in the types, and still needed to see the component doing its job. */
const NEEDED: Record<string, string[]> = {
  "alert-dialog": ["onConfirm"],
  avatar: ["name"],
  "description-list": ["items"],
  "input-group": ["start"],
  label: ["htmlFor"],
  modal: ["title"],
  pagination: ["onPageChange", "onNavigate"],
  "progress-bar": ["value"],
  radio: ["value"],
  /* A box with no size of its own. */
  image: ["wrapperClassName"],
  "scroll-area": ["className"],
  skeleton: ["className"],
};

type Prop = { name: string; required: boolean; default?: string };
type Docs = {
  name: string;
  components?: { name: string; props: Prop[] }[];
  stories?: { name: string; code?: string }[];
};

const items = [
  { dir: "r/docs", suffix: "" },
  { dir: "r/firebase/docs", suffix: "-firebase" },
].flatMap(({ dir, suffix }) =>
  readdirSync(dir).flatMap((file) => {
    const docs = JSON.parse(readFileSync(`${dir}/${file}`, "utf8")) as Docs;
    const story = ["base", "composites"]
      .map((tier) => `src/${tier}/${docs.name}${suffix}.stories.tsx`)
      .find((path) => existsSync(path));
    return story ? [{ ...docs, story }] : [];
  }),
);

const parse = (code: string) =>
  ts.createSourceFile(
    "story.tsx",
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );

/* The item's own component: the item's name in PascalCase, or its first one, as Toaster is toast's. */
const ownComponent = (item: Docs) =>
  item.components?.find(
    ({ name }) => name.toLowerCase() === item.name.replaceAll("-", ""),
  ) ?? item.components?.[0];

/** Optional props the Default's code passes to the item's own component. */
function extraProps(item: Docs, code: string): string[] {
  const component = ownComponent(item);
  const required = new Set(
    component?.props.filter((prop) => prop.required).map((prop) => prop.name),
  );
  const extras: string[] = [];
  let isShown = false;
  const visit = (node: ts.Node) => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText() === component?.name
    ) {
      isShown = true;
      for (const attribute of node.attributes.properties) {
        const name = attribute.name?.getText() ?? attribute.getText();
        if (
          name !== "key" &&
          !required.has(name) &&
          !NAMES.has(name) &&
          !NEEDED[item.name]?.includes(name)
        )
          extras.push(name);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(parse(code));
  /* A demo wrapper would hide the code the story is there to show. */
  return isShown ? extras : [`<${component?.name}> isn't in its code`];
}

/** Args in a story file's meta or Default that only say a prop's default again. */
function repeatedDefaults(item: Docs, source: string): string[] {
  const defaults = new Map(
    ownComponent(item)?.props.map((prop) => [prop.name, prop.default]),
  );
  const repeated: string[] = [];
  const visit = (node: ts.Node, inside: boolean) => {
    if (ts.isVariableDeclaration(node))
      inside = ["meta", "Default"].includes(node.name.getText());
    if (
      inside &&
      ts.isPropertyAssignment(node) &&
      node.name.getText() === "args" &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      for (const arg of node.initializer.properties)
        if (
          ts.isPropertyAssignment(arg) &&
          defaults.get(arg.name.getText()) === arg.initializer.getText()
        )
          repeated.push(arg.name.getText());
      return;
    }
    ts.forEachChild(node, (child) => visit(child, inside));
  };
  visit(parse(source), false);
  return repeated;
}

describe("every Default story", () => {
  const defaults = items.map((item) => ({
    item,
    code: item.stories?.find(({ name }) => name === "Default")?.code,
  }));

  it("shows the least code the component needs", () => {
    expect(defaults.length).toBeGreaterThan(100);
    const wrong = defaults.flatMap(({ item, code }) =>
      code === undefined
        ? [`${item.story}: no Default code`]
        : extraProps(item, code).map((prop) => `${item.story}: ${prop}`),
    );
    expect(wrong).toEqual([]);
  });

  it("repeats no default, in its own args or the meta's", () => {
    const wrong = items.flatMap((item) =>
      repeatedDefaults(item, readFileSync(item.story, "utf8")).map(
        (prop) => `${item.story}: ${prop}`,
      ),
    );
    expect(wrong).toEqual([]);
  });

  it("is caught when it passes more", () => {
    const button: Docs = {
      name: "button",
      components: [
        {
          name: "Button",
          props: [
            { name: "size", required: false, default: '"md"' },
            { name: "children", required: true },
          ],
        },
      ],
    };
    expect(extraProps(button, "<Button>Dye</Button>")).toEqual([]);
    expect(extraProps(button, '<p><Button size="lg">Dye</Button></p>')).toEqual(
      ["size"],
    );
    expect(extraProps(button, "<Demo />")).toHaveLength(1);
    const story = (args: string) => `const meta = { args: { ${args} } };`;
    expect(repeatedDefaults(button, story('size: "lg"'))).toEqual([]);
    expect(repeatedDefaults(button, story('size: "md"'))).toEqual(["size"]);
  });

  it("is excused only for props that exist", () => {
    const names = new Set(items.map(({ name }) => name));
    expect(Object.keys(NEEDED).filter((name) => !names.has(name))).toEqual([]);
  });
});
