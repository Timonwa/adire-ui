import type { SiteNavLink } from "@/lib/types";

/** The navbar section a path belongs to, so its link can show as current. */
export function getNavSection(pathname: string): SiteNavLink["section"] | null {
  if (pathname.startsWith("/docs/cli")) return "cli";
  if (pathname.startsWith("/builder")) return "create";
  if (/^\/docs\/(base|components|all-components)(\/|$)/.test(pathname))
    return "components";
  if (pathname.startsWith("/docs")) return "docs";
  return null;
}
