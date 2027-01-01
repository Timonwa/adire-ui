import { describe, expect, it } from "vitest";
import {
  getInstallDetails,
  isCatalogComponent,
} from "@/lib/server/data/component-pages.data";
import { getProps, takesOtherProps } from "@/lib/server/data/props.data";
import { COMPONENTS, resolveBlockItem } from "@/lib/server/data/registry.data";
import { getStorybookPath } from "@/lib/server/data/stats.data";

describe("a block's item", () => {
  it("resolves Adire UI's own item by either name, a Firebase one by its full name, and a theme-mode part, which the catalogs leave out", () => {
    const table = resolveBlockItem("@adire-ui-firebase/data-table");
    expect(table).toMatchObject({
      item: "@adire-ui-firebase/data-table",
      name: "data-table",
      title: "DataTable",
      path: "src/composites/data-table-firebase.tsx",
    });
    expect(isCatalogComponent(table)).toBe(false);
    /* The bare name is Adire UI's own DataTable, never the twin. */
    expect(resolveBlockItem("data-table").path).toBe(
      "src/composites/data-table.tsx",
    );

    expect(resolveBlockItem("button").path).toBe("src/base/button.tsx");
    expect(resolveBlockItem("@adire-ui/button")).toEqual(
      resolveBlockItem("button"),
    );
    const toggle = resolveBlockItem("theme-mode-toggle");
    expect(toggle.path).toBe("src/composites/theme-mode-toggle.tsx");
    expect(isCatalogComponent(toggle)).toBe(false);
    expect(COMPONENTS).not.toContainEqual(toggle);
  });

  it("fails on a missing, unknown or non-component item", () => {
    expect(() => resolveBlockItem(undefined)).toThrow(/needs an item/);
    expect(() => resolveBlockItem("not-an-item")).toThrow(/"not-an-item"/);
    expect(() => resolveBlockItem("@adire-ui-firebase/button")).toThrow();
    expect(() => resolveBlockItem("@someone/button")).toThrow();
    /* A helper in lib has no props, slots or page of its own. */
    expect(() => resolveBlockItem("cn")).toThrow();
  });
});

/* The first read builds the TypeScript program over the whole registry, which takes seconds. */
describe("what an item reads", { timeout: 30_000 }, () => {
  it("lists another registry's components, Adire UI's own, and the theme-mode parts it brings, but not itself", () => {
    const install = getInstallDetails(
      resolveBlockItem("@adire-ui-firebase/data-table"),
    );
    const titles = install.components.map((component) => component.title);
    expect(titles).toContain("Pagination");
    expect(titles).toContain("Checkbox");
    expect(titles).not.toContain("PagedShared");
    expect(install.helpers).toContain("cn");

    const toggle = getInstallDetails(
      resolveBlockItem("theme-mode-toggle"),
    ).components.map((component) => component.title);
    expect(toggle).toContain("ThemeModeProvider");
    expect(toggle).not.toContain("ThemeModeToggle");
  });

  it("reads a Firebase twin's props from its own file", () => {
    const names = getProps(
      resolveBlockItem("@adire-ui-firebase/pagination"),
    ).map((prop) => prop.name);
    expect(names).toContain("hasNextPage");
    expect(
      getProps(resolveBlockItem("pagination")).map((p) => p.name),
    ).not.toContain("hasNextPage");
  });

  it("links a twin to no Storybook page rather than its regular file's", () => {
    expect(getStorybookPath(resolveBlockItem("data-table"))).not.toBeNull();
    expect(
      getStorybookPath(resolveBlockItem("@adire-ui-firebase/data-table")),
    ).toBeNull();
  });

  it("tells a props type that takes only its own props from one that spreads an element's", () => {
    expect(takesOtherProps(resolveBlockItem("theme-mode-script"))).toBe(false);
    expect(takesOtherProps(resolveBlockItem("button"))).toBe(true);
  });
});
