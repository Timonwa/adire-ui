import { getDocsPageSource, getDocsNav, listPosts } from "@/lib/server";
import { ROUTES, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/config";
import type { DocsLink } from "@/lib/types";

export const dynamic = "force-static";

/* Each docs page links to its Markdown copy, which an assistant reads more cheaply than HTML; the changelog has none, so it links to the page, as the blog's posts do. */
function entry(link: DocsLink): string[] {
  if (link.href === ROUTES.site.changelog)
    return [
      `- [Changelog](${SITE_URL}${link.href}/): What changed in each release of the CLI and the components.`,
    ];
  if (link.external || !link.href.startsWith("/docs")) return [];
  const slug = link.href.replace(/^\/docs\/?/, "");
  const source = getDocsPageSource(slug);
  const own = source
    ? [
        `- [${source.title}](${SITE_URL}/markdown/${slug || "index"}.md): ${source.description}`,
      ]
    : [];
  return [...own, ...(link.children ?? []).flatMap(entry)];
}

export function GET() {
  const { introduction, groups } = getDocsNav();
  const sections = groups
    .map((group) => ({ title: group.title, lines: group.links.flatMap(entry) }))
    .filter((section) => section.lines.length > 0)
    .map((section) => `## ${section.title}\n\n${section.lines.join("\n")}`);
  const posts = listPosts().map(
    (post) =>
      `- [${post.title}](${SITE_URL}/blog/${post.slug}/): ${post.description}`,
  );
  if (posts.length > 0) sections.push(`## Blog\n\n${posts.join("\n")}`);
  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    ...(introduction ? entry(introduction) : []),
    "",
    sections.join("\n\n"),
    "",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
