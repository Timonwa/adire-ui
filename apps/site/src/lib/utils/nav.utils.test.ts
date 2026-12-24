import { describe, expect, it } from "vitest";
import type { DocsNav } from "@/lib/types";
import { getNavSection, getSidebar } from "./nav.utils";

const group = (id: string) => ({
  id,
  title: id,
  links: [{ title: id, href: `/docs/${id}` }],
});

const NAV: DocsNav = {
  introduction: { title: "Introduction", href: "/docs" },
  groups: ["get-started", "cli", "base", "components", "utilities"].map(group),
};

const ids = (nav: DocsNav) => nav.groups.map(({ id }) => id);

describe("getSidebar", () => {
  it("gives component pages the Components sidebar, led by its overview", () => {
    for (const path of [
      "/docs/all-components",
      "/docs/base/button",
      "/docs/components",
      "/docs/utilities/cn",
    ]) {
      const sidebar = getSidebar(NAV, path);
      expect(ids(sidebar)).toEqual(["base", "components", "utilities"]);
      expect(sidebar.introduction?.href).toBe("/docs/all-components");
      expect(sidebar.introduction?.title).toBe("Overview");
    }
  });

  it("gives every other docs page the Docs sidebar", () => {
    for (const path of ["/docs", "/docs/cli/add", "/docs/get-started"]) {
      const sidebar = getSidebar(NAV, path);
      expect(ids(sidebar)).toEqual(["get-started", "cli"]);
      expect(sidebar.introduction?.href).toBe("/docs");
    }
  });

  it("matches whole folder names, not prefixes", () => {
    expect(ids(getSidebar(NAV, "/docs/base-notes"))).not.toContain("base");
    expect(getNavSection("/docs/components-guide")).toBe("docs");
  });
});

describe("getNavSection", () => {
  it("marks utilities as part of Components", () => {
    expect(getNavSection("/docs/utilities/cn")).toBe("components");
    expect(getNavSection("/docs/theming")).not.toBe("components");
  });
});
