import { describe, expect, it } from "vitest";
import {
  getExports,
  getProps,
  getRootElements,
} from "@/lib/server/data/props.data";
import { COMPONENTS } from "@/lib/server/data/registry.data";

const button = COMPONENTS.find((entry) => entry.name === "button");
if (!button) throw new Error("registry.json has no button item.");

describe("props read from the types", () => {
  const props = getProps(button);
  const byName = new Map(props.map((prop) => [prop.name, prop]));

  it("lists the props Button declares, with the defaults its function sets", () => {
    expect(byName.get("variant")).toMatchObject({
      defaultValue: '"solid"',
      required: false,
    });
    expect(byName.get("size")).toMatchObject({ defaultValue: '"md"' });
    expect(byName.get("children")).toMatchObject({ required: true });
  });

  it("reads a prop that only one branch of a union has", () => {
    expect(byName.has("linkAs")).toBe(true);
  });

  it("types a prop from the branch that has it, and calls it optional when one branch leaves it out", () => {
    expect(byName.get("href")).toMatchObject({
      type: "string",
      required: false,
    });
    expect(byName.get("href")?.type).not.toBe("undefined");
  });

  it("reads a default set outside the component from its @default tag, and keeps the tag out of the description", () => {
    expect(byName.get("linkAs")?.defaultValue).toBe(
      `LinkProvider's link, or "a"`,
    );
    expect(byName.get("linkAs")?.description).not.toContain("@default");
    /* A prop with neither a destructured default nor a tag stays empty, not guessed. */
    expect(byName.get("start")?.defaultValue).toBeNull();
  });

  it("shows a default's fallback, not the expression around it", () => {
    expect(byName.get("tone")?.defaultValue).toBe('"primary"');
    expect(byName.get("tone")?.defaultValue).not.toContain("??");
  });

  it("spells out a short set of words and keeps a long one's name", () => {
    expect(byName.get("variant")?.type).toBe(
      '"solid" | "soft" | "outline" | "ghost" | "link"',
    );
    expect(byName.get("radius")?.type).not.toContain("|");
  });

  it("puts children last", () => {
    expect(props.at(-1)?.name).toBe("children");
  });

  it("leaves out the native element's own attributes", () => {
    expect(byName.has("onClick")).toBe(false);
    expect(byName.has("type")).toBe(false);
  });

  it("finds nothing for a component without a props type of that name", () => {
    expect(getProps(button, "NotAComponent")).toEqual([]);
  });
});

describe("exports read from the file", () => {
  const exports = getExports(button);

  it("lists components first and names each kind", () => {
    expect(exports[0]).toMatchObject({ name: "Button", kind: "component" });
    expect(
      exports.find((entry) => entry.name === "getButtonClasses")?.kind,
    ).toBe("function");
    expect(
      exports.find((entry) => entry.name === "ButtonToneContext")?.kind,
    ).toBe("context");
    expect(exports.find((entry) => entry.name === "ButtonProps")?.kind).toBe(
      "type",
    );
  });
});

describe("root elements read from the props type", () => {
  it("finds the button and the anchor a link turns it into", () => {
    expect(getRootElements(button)).toEqual(["button", "a"]);
  });

  it("finds nothing for a component without a props type of that name", () => {
    expect(getRootElements(button, "NotAComponent")).toEqual([]);
  });
});
