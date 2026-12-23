import type { MetadataRoute } from "next";
import { ROUTES, SITE_URL } from "@/lib/config";
import { isUnlisted, listDocsSlugs } from "@/lib/server";

export const dynamic = "force-static";

/** Every page a reader can reach from the navigation, as the static export writes it; unlisted pages stay out. */
export default function sitemap(): MetadataRoute.Sitemap {
  /* The export writes every page as <path>/index.html, so each address ends in a slash. */
  const fixed = [ROUTES.site.home, ROUTES.site.builder, ROUTES.site.changelog];
  const paths = [
    ...fixed.map((path) => (path === "/" ? path : `${path}/`)),
    ...listDocsSlugs()
      .filter((slug) => !isUnlisted(slug))
      .map((slug) => (slug ? `/docs/${slug}/` : "/docs/")),
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
