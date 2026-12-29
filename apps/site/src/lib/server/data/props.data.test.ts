import { describe, expect, it } from "vitest";
import {
  getExports,
  getFileExports,
  getProps,
  getRootElements,
  getSlots,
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

  it("shows a computed default in words from its @default tag, not the expression", () => {
    expect(byName.get("tone")?.defaultValue).toBe(
      'The tone of a container that sets `ButtonToneContext`, such as Alert, or "primary"',
    );
    expect(byName.get("tone")?.defaultValue).not.toContain("containerTone");
  });

  it("spells out a short set of words and keeps a long one's name", () => {
    expect(byName.get("variant")?.type).toBe(
      '"solid" | "surface" | "soft" | "outline" | "ghost" | "link"',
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

describe("slots read from the markup", () => {
  const dataTable = COMPONENTS.find((entry) => entry.name === "data-table");
  if (!dataTable) throw new Error("registry.json has no data-table item.");
  const slots = new Map(getSlots(dataTable).map((slot) => [slot.slot, slot]));

  it("reads each slot with the comment above it", () => {
    expect(slots.get("data-table")?.description).toBe(
      "The box holding the table and its paging bar, or the loading or empty state in their place. It takes `className`.",
    );
    expect(slots.get("data-table-head")?.element).toBe("<th>");
  });

  it("lists every element a slot sits on", () => {
    expect(slots.get("data-table-cell")?.element).toBe("<th> or <td>");
    const buttonSlot = getSlots(button).find((slot) => slot.slot === "button");
    expect(buttonSlot?.element).toBe("Link or <button>");
  });

  it("reads a slot set in a createElement props object, with its comment", () => {
    const link = COMPONENTS.find((entry) => entry.name === "link");
    if (!link) throw new Error("registry.json has no link item.");
    const linkSlot = getSlots(link).find((slot) => slot.slot === "link");
    expect(linkSlot?.description).not.toBe("");
    /* The element is chosen at runtime, so none is guessed, not even the <span> of a disabled link. */
    expect(linkSlot?.element).toBe("");
  });

  it("reads the files a component re-exports parts from", () => {
    expect(slots.has("data-table-toolbar")).toBe(true);
    /* A support file's parts render inside the component, so its slots count too. */
    expect(slots.has("data-table-page-bar")).toBe(true);
  });
});

describe("export definitions read from the source", () => {
  const dataTable = COMPONENTS.find((entry) => entry.name === "data-table");
  if (!dataTable) throw new Error("registry.json has no data-table item.");
  const shapes = new Map(
    [...getExports(button), ...getExports(dataTable)].map((item) => [
      item.name,
      item.shape,
    ]),
  );

  it("spells out a word set in its source order", () => {
    expect(shapes.get("SortDirection")).toEqual({
      kind: "code",
      code: 'type SortDirection = "asc" | "desc";',
    });
    /* An alias built from another type still shows its values, not the expression. */
    const radius = shapes.get("DataTableRadius");
    expect(radius?.kind === "code" && radius.code).toContain('"none"');
    expect(radius?.kind === "code" && radius.code).not.toContain("Exclude");
  });

  it("lists an object type's own fields with their defaults, leaving out native attributes", () => {
    const skeleton = shapes.get("DataTableSkeletonProps");
    const fields =
      skeleton?.kind === "members" ? skeleton.members.map((m) => m.name) : [];
    expect(fields).toContain("pageBar");
    expect(fields).not.toContain("onClick");
    const base = shapes.get("DataTableBaseProps");
    const spinner =
      base?.kind === "members"
        ? base.members.find((m) => m.name === "spinner")
        : undefined;
    expect(spinner?.defaultValue).toBe("true");
  });

  it("shows a function's signature and keeps comments out of code", () => {
    const helper = shapes.get("getButtonClasses");
    expect(helper?.kind === "code" && helper.code).toMatch(
      /^function getButtonClasses\(.*\): string$/,
    );
    const props = shapes.get("ButtonProps");
    expect(props?.kind === "code" && props.code).not.toContain("/**");
  });

  it("gives a component no definition, since its props table has one", () => {
    expect(shapes.get("Button")).toBeNull();
  });
});

describe("an item named for its concept", () => {
  it("reads the props of the component its file exports", () => {
    const toast = COMPONENTS.find((entry) => entry.name === "toast");
    if (!toast) throw new Error("registry.json has no toast item.");
    const names = getProps(toast).map((prop) => prop.name);
    expect(names).toContain("position");
    expect(names.length).toBeGreaterThan(0);
  });

  it("reads the defaults from that component, not the item's name", () => {
    const toast = COMPONENTS.find((entry) => entry.name === "toast");
    if (!toast) throw new Error("registry.json has no toast item.");
    const duration = getProps(toast).find((prop) => prop.name === "duration");
    expect(duration?.defaultValue).toBe("5000");
  });
});

describe("exports read from any registry file", () => {
  it("returns the named exports in the order asked, with their definitions", () => {
    const items = getFileExports("lib/focus.ts", [
      "keepFocusNearby",
      "useReturnFocus",
    ]);
    expect(items.map((item) => item.name)).toEqual([
      "keepFocusNearby",
      "useReturnFocus",
    ]);
    expect(items[0]?.shape?.kind).toBe("code");
  });

  it("reads a helper in lib, and skips a name the file doesn't export", () => {
    const items = getFileExports("lib/cn.ts", ["cn", "notAnExport"]);
    expect(items.map((item) => item.name)).toEqual(["cn"]);
  });
});

describe("an overloaded function", () => {
  it("shows every overload, one per line", () => {
    const [hook] = getFileExports("composites/list-controls.tsx", [
      "useListControls",
    ]);
    const code = hook?.shape?.kind === "code" ? hook.shape.code : "";
    expect(code.split("\n")).toHaveLength(2);
    expect(code).toContain('"cursor"');
    expect(code).toContain('"paged"');
  });
});
