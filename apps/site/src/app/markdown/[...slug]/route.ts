import {
  getDocsPageMarkdown,
  getDocsPageSource,
  getRootPageSource,
  listDocsSlugs,
} from "@/lib/server";

export const dynamic = "force-static";
export const dynamicParams = false;

/** Each docs page as /markdown/<slug>.md (the introduction as index.md), and the changelog. */
export function generateStaticParams() {
  return [
    ...listDocsSlugs().map((slug) => `${slug || "index"}.md`),
    "changelog.md",
  ].map((path) => ({ slug: path.split("/") }));
}

function readMarkdown(path: string): string | null {
  const source =
    path === "changelog"
      ? getRootPageSource(path)
      : getDocsPageSource(path === "index" ? "" : path);
  return source ? getDocsPageMarkdown(source) : null;
}

export async function GET(
  _request: Request,
  context: RouteContext<"/markdown/[...slug]">,
) {
  const { slug } = await context.params;
  const markdown = readMarkdown(slug.join("/").replace(/\.md$/, ""));
  if (!markdown) return new Response("Not found", { status: 404 });
  return new Response(markdown, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
