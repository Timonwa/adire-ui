import {
  getDocsPageSource,
  getReleasesMarkdown,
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
  /* The release list is data, so the changelog's copy takes the releases' own Markdown. */
  const changelog = path === "changelog" ? getRootPageSource(path) : null;
  const source = changelog
    ? { ...changelog, markdown: getReleasesMarkdown() }
    : getDocsPageSource(path === "index" ? "" : path);
  return source
    ? `# ${source.title}\n\n${source.description}\n\n${source.markdown}`
    : null;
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
