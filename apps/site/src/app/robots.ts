import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

export const dynamic = "force-static";

/* Nothing is blocked: a crawler must open a page to see its noindex. The preview frames, unlisted docs,
   showcase and 404 page carry it as a tag, and the Markdown copies as a header in vercel.json. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
