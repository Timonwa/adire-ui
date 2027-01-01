import type { MetadataRoute } from "next";
import { ROUTES } from "@/lib/config";
import {
  fetchReleases,
  getDocsPageSource,
  getLastModified,
  getPostLastModified,
  isUnlisted,
  listDocsSlugs,
  listCategories,
  listPosts,
  toDocsHref,
} from "@/lib/server";
import { toPageUrl } from "@/lib/utils";

export const dynamic = "force-static";

/* A page with no true date gets none: Google ignores dates it finds to be wrong. */
const entry = (path: string, lastModified?: string | null) => ({
  url: toPageUrl(path),
  ...(lastModified && { lastModified }),
});

/** Every page a reader can reach from the navigation, as the static export writes it; unlisted pages stay out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [newestRelease] = await fetchReleases();
  const posts = listPosts();
  return [
    entry(ROUTES.site.home),
    entry(ROUTES.site.builder),
    entry(ROUTES.site.changelog, newestRelease?.date),
    entry(ROUTES.site.blog, posts[0]?.date),
    ...listDocsSlugs()
      .filter((slug) => !isUnlisted(slug))
      .map((slug) => {
        const source = getDocsPageSource(slug);
        return entry(toDocsHref(slug), source && getLastModified(source.file));
      }),
    ...posts.map((post) =>
      entry(`/blog/${post.slug}`, getPostLastModified(post)),
    ),
    ...listCategories().map((category) =>
      entry(`/blog/category/${category}`, listPosts(category)[0]?.date),
    ),
  ];
}
