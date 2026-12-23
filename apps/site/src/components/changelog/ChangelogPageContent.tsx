import { notFound } from "next/navigation";
import { getReleasesMarkdown, getRootPageSource } from "@/lib/server";
import { ROUTES } from "@/lib/config";
import { DocsPageView } from "@/components/docs/DocsPageView";

/** The changelog, from content/pages/changelog.mdx, in the docs frame. */
export function ChangelogPageContent() {
  const source = getRootPageSource("changelog");
  if (!source) notFound();
  /* The releases are data, so their Markdown stands in for the page's own <Releases />. */
  return (
    <DocsPageView
      source={{ ...source, markdown: getReleasesMarkdown() }}
      href={ROUTES.site.changelog}
    />
  );
}
