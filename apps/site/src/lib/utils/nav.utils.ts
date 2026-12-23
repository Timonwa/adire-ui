import type { SiteNavLink } from "@/lib/types";
import { ROUTES } from "@/lib/config";

/** The navbar section a path belongs to, so its link can show as current. */
export function getNavSection(pathname: string): SiteNavLink["section"] | null {
  if (pathname.startsWith("/docs/cli")) return "cli";
  if (pathname.startsWith("/builder")) return "create";
  if (
    pathname.startsWith(ROUTES.docs.allComponents) ||
    /^\/docs\/(base|components)(\/|$)/.test(pathname)
  )
    return "components";
  if (pathname.startsWith("/docs")) return "docs";
  return null;
}
