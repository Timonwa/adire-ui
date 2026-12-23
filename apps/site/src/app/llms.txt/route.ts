import { getDocsPageSource, getDocsNav } from "@/lib/server";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/config";
import type { DocsLink } from "@/lib/types";

export const dynamic = "force-static";

/* Each docs page links to its Markdown copy, which an assistant reads more cheaply than HTML. */
function entry(link: DocsLink): string[] {
  if (link.external || !link.href.startsWith("/docs")) return [];
  const slug = link.href.replace(/^\/docs\/?/, "");
  const source = getDocsPageSource(slug);
  const own = source
    ? [
        `- [${source.title}](/markdown/${slug || "index"}.md): ${source.description}`,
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
