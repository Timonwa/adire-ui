import { ROUTES } from "@/lib/config";
import type { DocsNav, SiteNavLink } from "@/lib/types";
import type { SearchSection } from "./pagefind.utils";

type DocsSection = "docs" | "components" | "cli" | "guides";

/* The docs folders each section's sidebar holds; every folder not listed here is in Docs. */
const SECTION_FOLDERS: Record<Exclude<DocsSection, "docs">, string[]> = {
  components: ["base", "composites", "utilities"],
  cli: ["cli"],
  guides: ["guides", "integrations"],
};

const isUnder = (pathname: string, folder: string) =>
  pathname === `/docs/${folder}` || pathname.startsWith(`/docs/${folder}/`);

/* The docs section a path belongs to; /docs/components leads the Components section. */
function getDocsSection(pathname: string): DocsSection {
  if (isUnder(pathname, "components")) return "components";
  for (const [section, folders] of Object.entries(SECTION_FOLDERS))
    if (folders.some((folder) => isUnder(pathname, folder)))
      return section as DocsSection;
  return "docs";
}

/** The navbar section a path belongs to, so its link can show as current. */
export function getNavSection(pathname: string): SiteNavLink["section"] | null {
  if (pathname.startsWith("/builder")) return "create";
  if (pathname === "/blog" || pathname.startsWith("/blog/")) return "blog";
  if (pathname.startsWith("/docs")) return getDocsSection(pathname);
  return null;
}

/** The section's name, for the sidebar's label, the phone's drawer, and the search results' groups. */
export function getSidebarTitle(pathname: string): SearchSection {
  const titles: Record<DocsSection, SearchSection> = {
    docs: "Docs",
    components: "Components",
    cli: "CLI",
    guides: "Guides",
  };
  return titles[getDocsSection(pathname)];
}

/** The sidebar a docs page shows: only its own section's groups. A section of one group lists its pages flat. */
export function getSidebar(nav: DocsNav, pathname: string): DocsNav {
  const section = getDocsSection(pathname);
  if (section === "docs") {
    const owned = Object.values(SECTION_FOLDERS).flat();
    return {
      introduction: nav.introduction,
      groups: nav.groups.filter((group) => !owned.includes(group.folder)),
    };
  }
  const groups = nav.groups.filter((group) =>
    SECTION_FOLDERS[section].includes(group.folder),
  );
  return {
    introduction:
      section === "components"
        ? { title: "Overview", href: ROUTES.docs.components }
        : null,
    groups:
      groups.length === 1
        ? groups.map((group) => ({ ...group, flat: true }))
        : groups,
  };
}
