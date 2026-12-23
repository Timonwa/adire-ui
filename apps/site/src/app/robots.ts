import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { isUnlisted, listDocsSlugs } from "@/lib/server";

export const dynamic = "force-static";

/* Preview frames are parts of other pages, not pages a search should list. Unlisted pages
   carry a noindex tag, which a crawler must reach to read, so only their Markdown copies are disallowed. */
export default function robots(): MetadataRoute.Robots {
  const unlistedCopies = listDocsSlugs()
    .filter(isUnlisted)
    .map((slug) => `/markdown/${slug}.md`);
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/preview/", ...unlistedCopies],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
