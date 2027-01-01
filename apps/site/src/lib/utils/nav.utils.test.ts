import { describe, expect, it } from "vitest";
import type { DocsNav } from "@/lib/types";
import { getNavSection, getSidebar, getSidebarTitle } from "./nav.utils";

const group = (id: string) => ({
  id,
  title: id,
  flat: false,
  links: [{ title: id, href: `/docs/${id}` }],
});

const NAV: DocsNav = {
  introduction: { title: "Introduction", href: "/docs" },
  groups: [
    "get-started",
    "cli",
    "guides",
    "base",
    "composites",
    "utilities",
    "resources",
  ].map(group),
};

const ids = (nav: DocsNav) => nav.groups.map(({ id }) => id);

describe("getSidebar", () => {
  it("gives component pages the Components sidebar, led by its overview", () => {
    for (const path of [
      "/docs/components",
      "/docs/base/button",
      "/docs/composites",
      "/docs/utilities/cn",
    ]) {
      const sidebar = getSidebar(NAV, path);
      expect(ids(sidebar)).toEqual(["base", "composites", "utilities"]);
      expect(sidebar.introduction?.href).toBe("/docs/components");
      expect(sidebar.introduction?.title).toBe("Overview");
    }
  });

  it("gives CLI and guide pages only their own pages, listed flat", () => {
    for (const [path, id] of [
      ["/docs/cli/add", "cli"],
      ["/docs/guides", "guides"],
      ["/docs/guides/forms", "guides"],
    ] as const) {
      const sidebar = getSidebar(NAV, path);
      expect(ids(sidebar)).toEqual([id]);
      expect(sidebar.groups[0]?.flat).toBe(true);
      expect(sidebar.introduction).toBeNull();
    }
  });

  it("gives every other docs page the Docs sidebar, without the other sections", () => {
    for (const path of ["/docs", "/docs/get-started", "/docs/resources/faq"]) {
      const sidebar = getSidebar(NAV, path);
      expect(ids(sidebar)).toEqual(["get-started", "resources"]);
      expect(sidebar.introduction?.href).toBe("/docs");
    }
  });

  it("matches whole folder names, not prefixes", () => {
    expect(ids(getSidebar(NAV, "/docs/base-notes"))).not.toContain("base");
    expect(getNavSection("/docs/composites-guide")).toBe("docs");
    expect(getNavSection("/docs/guides-old")).toBe("docs");
  });
});

describe("getNavSection", () => {
  it("marks each page's navbar section", () => {
    expect(getNavSection("/docs/utilities/cn")).toBe("components");
    expect(getNavSection("/docs/cli/init")).toBe("cli");
    expect(getNavSection("/docs/guides/tables")).toBe("guides");
    expect(getNavSection("/blog")).toBe("blog");
    expect(getNavSection("/blog/launch")).toBe("blog");
    expect(getNavSection("/blogroll")).toBeNull();
    expect(getNavSection("/docs/theming")).toBe("docs");
  });
});

describe("getSidebarTitle", () => {
  it("names the section", () => {
    expect(getSidebarTitle("/docs/guides/forms")).toBe("Guides");
    expect(getSidebarTitle("/docs/cli")).toBe("CLI");
    expect(getSidebarTitle("/docs/base/button")).toBe("Components");
    expect(getSidebarTitle("/docs/theming")).toBe("Docs");
  });
});
