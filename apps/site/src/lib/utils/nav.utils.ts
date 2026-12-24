import { ROUTES } from "@/lib/config";
import type { DocsNav, SiteNavLink } from "@/lib/types";

/* The docs folders that make up the Components sidebar; every other folder is in the Docs sidebar. */
const COMPONENT_FOLDERS = ["base", "components", "utilities"];

const isComponentPath = (pathname: string) =>
  ["all-components", ...COMPONENT_FOLDERS].some(
    (folder) =>
      pathname === `/docs/${folder}` || pathname.startsWith(`/docs/${folder}/`),
  );

/** The navbar section a path belongs to, so its link can show as current. */
export function getNavSection(pathname: string): SiteNavLink["section"] | null {
  if (pathname.startsWith("/docs/cli")) return "cli";
  if (pathname.startsWith("/builder")) return "create";
  if (isComponentPath(pathname)) return "components";
  if (pathname.startsWith("/docs")) return "docs";
  return null;
}

/** The sidebar a docs page shows: Components, led by the all-components page, or Docs. */
export function getSidebar(nav: DocsNav, pathname: string): DocsNav {
  const isComponents = isComponentPath(pathname);
  return {
    introduction: isComponents
      ? { title: "All components", href: ROUTES.docs.allComponents }
      : nav.introduction,
    groups: nav.groups.filter(
      (group) => COMPONENT_FOLDERS.includes(group.id) === isComponents,
    ),
  };
}
